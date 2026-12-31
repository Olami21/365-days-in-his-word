// Shared by the content checks: loads the app's TypeScript modules and reads the passage table.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

export const root = path.resolve(import.meta.dirname, "../..");
const require = createRequire(import.meta.url);
const cache = new Map();

export function loadTs(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  const mod = { exports: {} };
  cache.set(file, mod);
  const localRequire = (id) => {
    if (id === "server-only") return {};
    if (!id.startsWith(".") && !id.startsWith("@/")) return require(id);
    const base = id.startsWith("@/") ? path.join(root, "src", id.slice(2)) : path.resolve(path.dirname(file), id);
    if (base.endsWith(".json")) return JSON.parse(fs.readFileSync(base, "utf8"));
    return loadTs(`${base}.ts`);
  };
  new Function("require", "module", "exports", outputText)(localRequire, mod, mod.exports);
  return mod.exports;
}

export const books = JSON.parse(fs.readFileSync(path.join(root, "src/data/bible-books.json"), "utf8"));

// The reader fetches /bible/<translation>/<book>.json; serve it from public/.
globalThis.fetch = async (url) => {
  const file = path.join(root, "public", url);
  return { ok: fs.existsSync(file), json: async () => JSON.parse(fs.readFileSync(file, "utf8")) };
};

export const reader = loadTs(path.join(root, "src/lib/bible/reader.ts"));

export const loadPassage = (p) =>
  reader.getBiblePassage("KJV", p.bookId, p.startChapter, p.endChapter, p.startVerse, p.endVerse);

/** Rows of docs/reading-plan-days-008-365.md, each label turned into reader arguments. */
export function tableDays() {
  const text = fs.readFileSync(path.join(root, "docs/reading-plan-days-008-365.md"), "utf8");
  return [...text.matchAll(/^\| (\d+) \| (.+?) \| (\d+) \|$/gm)].map(([, day, label, verses]) => ({
    day: Number(day),
    verses: Number(verses),
    passages: label.split("; ").map(parseReference),
  }));
}

export function parseReference(reference) {
  const book = books.find((b) => {
    const names = b.id === "psalms" ? [b.name, "Psalm"] : [b.name];
    return names.some((n) => reference === n || reference.startsWith(`${n} `));
  });
  if (!book) throw new Error(`Unknown book in "${reference}"`);
  const rest = reference.replace(/^(Psalm |.*?(?= \d[\d:–]*$) )/, "");
  if (rest === reference) return { bookId: book.id, reference, startChapter: 1, endChapter: book.chapters };
  const verse = rest.match(/^(\d+):(\d+)(?:–(\d+))?$/);
  if (verse) {
    const [, c, a, z] = verse;
    return { bookId: book.id, reference, startChapter: +c, endChapter: +c, startVerse: +a, endVerse: +(z ?? a) };
  }
  const [a, z] = rest.split("–").map(Number);
  return { bookId: book.id, reference, startChapter: a, endChapter: z ?? a };
}
