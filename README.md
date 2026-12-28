# 365 Days in His Word — Bible data update

## Installation

Merge the `public` and `scripts` folders in this archive into the root of your existing Next.js project.

When Windows asks, allow the folders to merge and replace:
- `scripts/import-bible-data.mjs`

Do not delete or replace the rest of your project.

## Verify

From the project root, run:

```cmd
npm.cmd run import:bible
```

This command now validates the supplied local Bible files. It does not download anything.

Then run:

```cmd
npm.cmd run build
```

## Included translations

- KJV — King James Version, 1769 text
- WEB — World English Bible Updated, eBible.org edition
- ASV — American Standard Version, 1901

Each translation contains 66 canonical books, 1,189 chapters, and verse records in the local JSON structure expected by `src/lib/bible/reader.ts`.

ASV source datasets contain a number of intentionally blank verse placeholders reflecting textual differences. Those blank placeholders are omitted; original verse numbers are preserved, so some ASV chapters legitimately have gaps in verse numbering.

## Source and rights notes

- KJV and ASV: supplied public-domain JSON files.
- WEB: supplied eBible.org `engwebu` HTML archive. The archive identifies the World English Bible as public domain.
- WEB source: https://ebible.org/engwebu/
- KJV/ASV source archive supplied by the project owner.

The Bible data is stored locally under `public/bible/{KJV,WEB,ASV}/`. No runtime Bible API is required.
