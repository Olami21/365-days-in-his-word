// Validates the reading plan and quizzes against public/bible/KJV.
import assert from "node:assert/strict";
import path from "node:path";
import { books, loadPassage, loadTs, parseReference, root, tableDays } from "./lib/content.mjs";

const { READING_PLAN } = loadTs(path.join(root, "src/lib/reading-plan.ts"));
const { ASSESSMENT_QUESTIONS } = loadTs(path.join(root, "src/lib/assessment-questions.ts"));
const table = new Map(tableDays().map((row) => [row.day, row]));

// Same rule as src/app/api/assessment/route.ts.
const normalize = (v) => v.trim().toLowerCase().replace(/[.,!?;:'"‘’“”]/g, "").replace(/\s+/g, " ");
const key = (v) => `${v.chapter}:${v.number}`;
const ids = new Set();
const unique = (id) => { assert(!ids.has(id), `duplicate ID ${id}`); ids.add(id); };
const filled = (value, where) => assert(typeof value === "string" && value.trim() && !/TODO|TBD|lorem/i.test(value), `${where} is empty or a placeholder`);
const seenText = new Map();
const legacyCase = [];

assert.deepEqual(Object.keys(ASSESSMENT_QUESTIONS).sort(), READING_PLAN.map((d) => d.id).sort());

for (const [index, day] of READING_PLAN.entries()) {
  const isNew = day.dayNumber >= 8;
  assert.equal(day.dayNumber, index + 1, "days must be contiguous and in order");
  assert.equal(day.id, `day-${String(day.dayNumber).padStart(3, "0")}`);
  unique(day.id);
  for (const field of ["title", "theme", "subtitle", "overview", "context", "suggestedPrayer"]) filled(day[field], `${day.id} ${field}`);
  for (const [field, min, max] of [["keyLessons", 3, 6], ["connections", 3, 6], ["reflectionQuestions", 3, 5]]) {
    assert(day[field].length >= min && day[field].length <= max, `${day.id} ${field} count`);
    day[field].forEach((v) => filled(v, `${day.id} ${field}`));
  }
  // No filler repeated between days.
  for (const text of [day.title, day.overview, day.context, day.suggestedPrayer, ...day.keyLessons, ...day.reflectionQuestions]) {
    assert(!seenText.has(text), `${day.id} repeats text from ${seenText.get(text)}`);
    seenText.set(text, day.id);
  }

  const verses = new Map();
  for (const passage of day.readings) {
    unique(passage.id);
    const book = books.find((b) => b.id === passage.bookId);
    assert(book && book.name === passage.bookName && book.testament === passage.testament, `${passage.id} book details`);
    const loaded = await loadPassage(passage);
    const fromLabel = await loadPassage(parseReference(passage.reference));
    assert(loaded.length, `${passage.id} is empty`);
    assert.deepEqual(loaded.map(key), fromLabel.map(key), `${passage.id}: label "${passage.reference}" does not match its range`);
    verses.set(passage.id, { bookId: passage.bookId, keys: new Set(loaded.map(key)), text: loaded });
  }

  if (isNew) {
    const main = day.readings.filter((p) => !p.companion);
    const companions = day.readings.filter((p) => p.companion);
    assert.deepEqual(main.map((p) => p.reference), table.get(day.dayNumber).passages.map((p) => p.reference), `${day.id} main reading differs from the table`);
    assert(companions.length === 2 && companions[0].bookId === "psalms" && companions[1].testament === "new", `${day.id} needs a companion Psalm and New Testament passage`);
  }

  const { memoryVerse } = day;
  const [verse] = await loadPassage(parseReference(memoryVerse.reference));
  if (!isNew && memoryVerse.text !== verse.text) {
    assert.equal(memoryVerse.text.toLowerCase(), verse.text.toLowerCase(), `${day.id} memory verse`);
    legacyCase.push(memoryVerse.reference);
  } else assert.equal(memoryVerse.text, verse.text, `${day.id} memory verse`);

  const questions = ASSESSMENT_QUESTIONS[day.id];
  assert.equal(questions.length, 4, `${day.id} question count`);
  if (isNew) assert.equal(questions.filter((q) => q.type === "fill").length, 2, `${day.id} needs 2 fill-ins`);
  for (const q of questions) {
    unique(q.id);
    filled(q.question, q.id);
    filled(q.explanation, q.id);
    const source = verses.get(q.passageId);
    assert(source, `${q.id}: passage ${q.passageId} is not in this day`);
    const cited = await loadPassage(parseReference(q.passage));
    assert.equal(parseReference(q.passage).bookId, source.bookId, `${q.id}: reference is from another book`);
    assert(cited.length && cited.every((v) => source.keys.has(key(v))), `${q.id}: ${q.passage} is outside the reading`);
    assert(day.assessmentReferences.some((r) => r.passageId === q.passageId && r.reference === q.passage), `${q.id}: not in assessmentReferences`);
    if (q.type === "multiple-choice") {
      assert.equal(new Set(q.options).size, 4, `${q.id} needs 4 different options`);
      assert(q.options.includes(q.correctAnswer), `${q.id} answer is not an option`);
    } else {
      const accepted = q.acceptedAnswers.map(normalize);
      assert(accepted.includes(normalize(q.displayAnswer)), `${q.id}: displayed answer would be marked wrong`);
      if (isNew) assert(accepted.length >= 2, `${q.id} needs several accepted wordings`);
    }
  }
}
console.log(`Content OK: ${READING_PLAN.length} of 365 days, ${ids.size} unique IDs`);
if (legacyCase.length) console.log(`Note: days 1-7 differ from the KJV file only in capitals: ${legacyCase.join(", ")}`);
