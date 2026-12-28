import books from "@/data/bible-books.json";

export type BibleTranslation = "KJV" | "WEB" | "ASV";
export type BibleVerse = { number: number; text: string; chapter: number };
export type BibleBook = (typeof books)[number];

export function getBibleBook(bookId: string): BibleBook | undefined {
  return books.find((book) => book.id === bookId);
}

export async function getBibleChapter(
  translation: BibleTranslation,
  bookId: string,
  chapter: number,
  signal?: AbortSignal
): Promise<BibleVerse[]> {
  const book = getBibleBook(bookId);
  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
    throw new Error("That Bible chapter is not available.");
  }

  const response = await fetch(`/bible/${translation}/${bookId}.json`, {
    signal,
    cache: "force-cache",
  });
  if (!response.ok) {
    throw new Error(`The ${translation} text for ${book.name} could not be loaded. Make sure the Bible data import has been completed.`);
  }

  const data = (await response.json()) as {
    chapters?: Record<string, Array<{ number: number; text: string }>>;
  };
  const verses = data.chapters?.[String(chapter)];
  if (!Array.isArray(verses) || verses.length === 0) {
    throw new Error(`${book.name} ${chapter} is missing from the local Bible library.`);
  }
  return verses.map((verse) => ({ ...verse, chapter }));
}

export async function getBiblePassage(
  translation: BibleTranslation,
  bookId: string,
  startChapter: number,
  endChapter: number,
  startVerse?: number,
  endVerse?: number,
  signal?: AbortSignal
): Promise<BibleVerse[]> {
  if (endChapter < startChapter) throw new Error("Invalid passage range.");
  const chapters = await Promise.all(
    Array.from({ length: endChapter - startChapter + 1 }, (_, index) =>
      getBibleChapter(translation, bookId, startChapter + index, signal)
    )
  );
  return chapters.flat().filter((verse) => {
    if (startChapter === endChapter) {
      if (startVerse !== undefined && verse.number < startVerse) return false;
      if (endVerse !== undefined && verse.number > endVerse) return false;
    } else {
      if (verse.chapter === startChapter && startVerse !== undefined && verse.number < startVerse) return false;
      if (verse.chapter === endChapter && endVerse !== undefined && verse.number > endVerse) return false;
    }
    return true;
  });
}
