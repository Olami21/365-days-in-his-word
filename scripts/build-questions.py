"""Writes a quiz data file. Usage: build-questions.py <first> <last> <questions.py>
Each question takes its reference and passage ID, in order, from the day's assessmentReferences.
Also fills empty memory verse texts from public/bible/KJV."""
import json, re, sys
first, last = int(sys.argv[1]), int(sys.argv[2])
scope = {}
exec(open(sys.argv[3]).read(), scope)
tag = f"{first:03d}-{last:03d}"
plan_file = f"src/lib/reading-plan-data/days-{tag}.ts"
plan = open(plan_file).read()
refs = re.findall(r'\{ passageId: "([^"]+)", reference: "([^"]+)" \}', plan)
j = lambda x: json.dumps(x, ensure_ascii=False)
assert sorted(scope["D"]) == list(range(first, last + 1)) and len(refs) == 4 * len(scope["D"])
out = ('import "server-only";\n\nimport type { AssessmentQuestion } from "../assessment-questions";\n\n'
       f"export const QUESTIONS_{tag.replace('-', '_')}: Record<string, AssessmentQuestion[]> = {{\n")
for n, day in enumerate(range(first, last + 1)):
    out += f'  "day-{day:03d}": [\n'
    for i, q in enumerate(scope["D"][day]):
        pid, ref = refs[n * 4 + i]
        out += f'    {{\n      id: "day-{day:03d}-q{i+1}",\n      type: {j(q[0])},\n      passage: {j(ref)},\n      passageId: {j(pid)},\n      question: {j(q[1])},\n'
        key1, key2 = ("options", "correctAnswer") if q[0] == "multiple-choice" else ("acceptedAnswers", "displayAnswer")
        out += f"      {key1}: {j(q[2])},\n      {key2}: {j(q[3])},\n      explanation: {j(q[4])},\n    }},\n"
    out += "  ],\n"
open(f"src/lib/assessment-data/days-{tag}.ts", "w").write(out + "};\n")

books = {b["name"]: b["id"] for b in json.load(open("src/data/bible-books.json"))}
books["Psalm"] = "psalms"
def verse(m):
    book, cv = m.group(1).rsplit(" ", 1)
    c, v = cv.split(":")
    chapter = json.load(open(f"public/bible/KJV/{books[book]}.json"))["chapters"][c]
    text = next(x["text"] for x in chapter if x["number"] == int(v))
    return f'memoryVerse: {{ reference: "{m.group(1)}", text: {j(text)}, translation: "KJV" }}'
open(plan_file, "w").write(re.sub(r'memoryVerse: \{ reference: "([^"]+)", text: "", translation: "KJV" \}', verse, plan))
