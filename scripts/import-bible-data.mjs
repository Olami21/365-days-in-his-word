import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const books = JSON.parse(
  await readFile(path.join(root, "src/data/bible-books.json"), "utf8")
);
const translations = ["KJV", "WEB", "ASV"];

let failed = false;

for (const translation of translations) {
  let chapterCount = 0;
  let verseCount = 0;
  console.log(`\nValidating ${translation}...`);

  for (const book of books) {
    const file = path.join(
      root,
      "public/bible",
      translation,
      `${book.id}.json`
    );

    try {
      await access(file);
    } catch {
      console.error(`Missing file: public/bible/${translation}/${book.id}.json`);
      failed = true;
      continue;
    }

    const data = JSON.parse(await readFile(file, "utf8"));
    if (data.translation !== translation || data.book !== book.name) {
      console.error(`${translation}: incorrect metadata in ${book.name}.json`);
      failed = true;
      continue;
    }

    const chapters = data.chapters;
    const chapterKeys = Object.keys(chapters ?? {});
    if (chapterKeys.length !== book.chapters) {
      console.error(
        `${translation}: ${book.name} expected ${book.chapters} chapters, found ${chapterKeys.length}`
      );
      failed = true;
      continue;
    }

    for (let chapter = 1; chapter <= book.chapters; chapter++) {
      const verses = chapters[String(chapter)];
      if (!Array.isArray(verses) || verses.length === 0) {
        console.error(`${translation}: missing ${book.name} ${chapter}`);
        failed = true;
        continue;
      }

      let previous = 0;
      for (const verse of verses) {
        if (
          !Number.isInteger(verse.number) ||
          verse.number <= previous ||
          typeof verse.text !== "string" ||
          !verse.text.trim()
        ) {
          console.error(
            `${translation}: invalid verse in ${book.name} ${chapter}`
          );
          failed = true;
          break;
        }
        previous = verse.number;
        verseCount++;
      }
      chapterCount++;
    }
  }

  if (chapterCount === 1189) {
    console.log(
      `${translation}: ${books.length} books, ${chapterCount.toLocaleString()} chapters, ${verseCount.toLocaleString()} verses.`
    );
  } else {
    console.error(`${translation}: validation incomplete.`);
  }
}

if (failed) {
  console.error("\nBible data validation failed. Do not deploy yet.");
  process.exitCode = 1;
} else {
  console.log("\nAll three local Bible translations passed validation.");
  console.log("No external download is required.");
}
