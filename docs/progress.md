# Content progress: days 8–365

Branch: `content-days-8-365` (never push to `main`).

## Status
| Batch | Days | State |
|---:|---|---|
| 1 | 8–14 | Approved |
| 2 | 15–21 | Committed |
| 3 | 22–28 | Committed |
| 4 | 29–35 | Committed |
| 5 | 36–42 | Committed |
| 6 | 43–49 | Committed |
| 7 | 50–56 | Committed |
| 8 | 57–63 | Committed |
| 9 | 64–70 | Committed |

Next: days 71–77 (starts at Numbers 31). Continue 7 days at a time to day 365 without waiting for review.

## Adding a batch
1. Main readings come from `docs/reading-plan-days-008-365.md`; do not change order or split.
2. Add `src/lib/reading-plan-data/days-NNN-NNN.ts` and `src/lib/assessment-data/days-NNN-NNN.ts`, and spread them into `reading-plan.ts` and `assessment-questions.ts`.
3. Run `python3 scripts/build-questions.py FIRST LAST questions.py` to write the quiz file and fill memory verses from the KJV files (see the script header; batch 1 was built the same way).
4. Run `npx tsc --noEmit`, `node scripts/validate-content.mjs`, `node scripts/test-reader.mjs`; commit.

## Conventions
- Companion readings have `companion: true`: one Psalm and one New Testament passage.
- Passage IDs: `{book}-day-NNN` (numbered books drop the number, as in `peter-day-003`; add `-2` on a clash).
- Each day: 2 multiple-choice and 2 fill-in questions, fill-ins with at least 2 accepted wordings.
- Memory verses match the KJV file exactly ("Lord", not "LORD").

## For the owner to check
- Companion passages are editorial choices.
- Interpretive notes: Sodom's sin (day 8), "tempt" and Christ typology (day 9), Romans 9 election (day 10), Hebrews 12:17 (day 11), Jacob's vow (day 12), the wrestler (day 13), levirate duty (day 16), Joseph’s divining cup (day 18), 70 or 75 people (day 19), Shiloh (day 20), Eliphaz’s speech (day 21), Job 13:15 translation and the longing for a mediator (days 23–24), Job 19:25–27 (day 26), who speaks in Job 24 and 27 (days 27–28), Elihu (days 29–31), “unicorn”, behemoth and leviathan (day 32), Job 42:6 and Exodus 3:22 (day 33), Exodus 4:24–26 and 6:3 (day 34), Pharaoh’s hardened heart and Exodus 9:6 (day 35), the Red sea (day 37), sabbath, numbering of the commandments and servant laws including Exodus 21:20–21 (day 39), penalty laws and the Angel (day 40), tabernacle symbolism (days 41–42), God “repenting” and the Levites’ killing (day 43), Exodus 34:7 and seeing God’s face (day 44), “meat offering” (day 47), blood and Acts 15 (day 49), strange fire and food laws (day 50), childbirth and “leprosy” (day 51), “scapegoat” and Leviticus 18:22 (day 53), penalty laws, the bondmaid and priests with blemishes (day 54), Leviticus 25:44–46 on lifelong servitude (day 56), covenant blessings and devoted things (day 57), census totals (day 58), 22,300 against 22,000 Levites (day 59), the test for a suspected wife (day 60), Levites’ starting age (day 62), Miriam and Moses’ wife (day 63), Psalm 91’s promises (day 64), the sabbath breaker and Korah (day 65), Moses’ sin at Meribah (day 66), destruction of cities (day 67), Phinehas (day 68), household authority over vows (day 70).
- KJV files append letter subscriptions to closing verses (seen at 2 Corinthians 13:14); clean before the epistles are read.
- Days 8, 14 and 16 include sexual sin or violence (Genesis 19, 34, 38–39), and days 21–22 include Job’s wish for death (Job 3 and 6); check the wording suits your readers.
- "Lord"/"LORD": days 1–7 use "LORD" in three memory verses.
- Days 1–7, not altered: day 5 Q4 rejects "bounds" wording; day 6 Q2 rejects "northward and southward and eastward and westward"; day 7 Q1 says "Abraham" for Genesis 15.
- From day 274 the main reading is New Testament, so the companion NT passage will be a second one.
- `reading-plan.ts` is loaded by browser pages; all 365 days will make a large download. Consider loading days on demand.
