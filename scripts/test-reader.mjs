// Loads every main reading in the table through the app's reader.
import assert from "node:assert/strict";
import { loadPassage, parseReference, tableDays } from "./lib/content.mjs";

const days = tableDays();
assert.equal(days.length, 358);
let loaded = 0;
for (const { day, verses, passages } of days) {
  let count = 0;
  for (const passage of passages) {
    count += (await loadPassage(passage)).length;
    loaded++;
  }
  assert.equal(count, verses, `day ${day}: reader returned ${count} verses, table says ${verses}`);
}

// Edge cases: one-chapter books (whole and partial), partial chapters, verse ranges across chapters.
const cases = { Obadiah: 21, Philemon: 25, "2 John": 13, "3 John": 14, Jude: 25, "Jude 1:3–4": 2, "Luke 1:5–25": 21, "Psalm 119": 176 };
for (const [reference, expected] of Object.entries(cases)) {
  assert.equal((await loadPassage(parseReference(reference))).length, expected, reference);
}
const across = { bookId: "john", startChapter: 7, endChapter: 8, startVerse: 53, endVerse: 11 };
assert.equal((await loadPassage(across)).length, 12);
console.log(`Reader OK: 358 days, ${loaded} passages, ${Object.keys(cases).length + 1} edge cases`);
