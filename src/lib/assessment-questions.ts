import "server-only";

import { QUESTIONS_008_014 } from "./assessment-data/days-008-014";
import { QUESTIONS_015_021 } from "./assessment-data/days-015-021";
import { QUESTIONS_022_028 } from "./assessment-data/days-022-028";
import { QUESTIONS_029_035 } from "./assessment-data/days-029-035";
import { QUESTIONS_036_042 } from "./assessment-data/days-036-042";
import { QUESTIONS_043_049 } from "./assessment-data/days-043-049";
import { QUESTIONS_050_056 } from "./assessment-data/days-050-056";
import { QUESTIONS_057_063 } from "./assessment-data/days-057-063";
import { QUESTIONS_064_070 } from "./assessment-data/days-064-070";


export type MultipleChoiceQuestion = {
  id: string;
  type: "multiple-choice";
  passage: string;
  passageId: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
};

export type FillQuestion = {
  id: string;
  type: "fill";
  passage: string;
  passageId: string;
  question: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  explanation: string;
};

export type AssessmentQuestion =
  | MultipleChoiceQuestion
  | FillQuestion;

export const ASSESSMENT_QUESTIONS: Record<
  string,
  AssessmentQuestion[]
> = {
  "day-001": [
    {
      id: "day-001-q1",
      type: "multiple-choice",
      passage: "Genesis 1:1",
      passageId: "genesis",
      question: "What did God create in the beginning?",
      options: [
        "The heavens and the earth",
        "The sun and the moon",
        "The animals and humanity",
        "The seas and mountains",
      ],
      correctAnswer: "The heavens and the earth",
      explanation:
        "Genesis opens by establishing God as the Creator of the heavens and the earth.",
    },
    {
      id: "day-001-q2",
      type: "fill",
      passage: "Genesis 1:26–27",
      passageId: "genesis",
      question:
        "In whose image did God create humanity?",
      acceptedAnswers: ["his image", "his own image", "in his image", "in his own image", "god", "god's image", "god's own image", "in god's image", "the image of god", "in the image of god"],
      displayAnswer: "His image",
      explanation:
        "Humanity was created in God's image, establishing human dignity and responsibility.",
    },
    {
      id: "day-001-q3",
      type: "multiple-choice",
      passage: "Psalm 8:3–6",
      passageId: "psalms",
      question:
        "What question does the Psalmist ask when considering God's creation?",
      options: [
        "Who can understand the heavens?",
        "What is man, that thou art mindful of him?",
        "Why did God create the earth?",
        "Where does wisdom come from?",
      ],
      correctAnswer:
        "What is man, that thou art mindful of him?",
      explanation:
        "Psalm 8 reflects on God's greatness and the remarkable attention He gives to humanity.",
    },
    {
      id: "day-001-q4",
      type: "fill",
      passage: "John 1:1–3",
      passageId: "john",
      question:
        "Complete the statement: In the beginning was the ______.",
      acceptedAnswers: ["word", "the word"],
      displayAnswer: "Word",
      explanation:
        "John introduces Jesus as the Word, who existed with God and was God.",
    },
  ],

  "day-002": [
    {
      id: "day-002-q1",
      type: "multiple-choice",
      passage: "Genesis 3:1–6",
      passageId: "genesis-day-002",
      question:
        "What did the serpent first do when speaking to Eve?",
      options: [
        "Questioned what God had said",
        "Asked her to leave the garden",
        "Told her to speak to Adam",
        "Promised her a new home",
      ],
      correctAnswer: "Questioned what God had said",
      explanation:
        "The serpent began by questioning God's instruction, introducing doubt about His word.",
    },
    {
      id: "day-002-q2",
      type: "fill",
      passage: "Genesis 4:6–8",
      passageId: "genesis-day-002",
      question:
        "What was the name of the brother Cain killed?",
      acceptedAnswers: ["abel"],
      displayAnswer: "Abel",
      explanation:
        "Cain killed his brother Abel. The account demonstrates how sin affected human relationships.",
    },
    {
      id: "day-002-q3",
      type: "multiple-choice",
      passage: "Psalm 19:7–11",
      passageId: "psalms-day-002",
      question:
        "How does Psalm 19 describe the law of the LORD?",
      options: [
        "Perfect, converting the soul",
        "Unnecessary for the righteous",
        "A source of human pride",
        "A temporary instruction",
      ],
      correctAnswer: "Perfect, converting the soul",
      explanation:
        "Psalm 19 celebrates the perfection and life-giving value of God's instruction.",
    },
    {
      id: "day-002-q4",
      type: "multiple-choice",
      passage: "John 1:9–14",
      passageId: "john-day-002",
      question:
        "How does John describe the true Light?",
      options: [
        "The light of the natural world",
        "The true Light that lighteth every man",
        "A light created by humanity",
        "A light that darkness overcame",
      ],
      correctAnswer:
        "The true Light that lighteth every man",
      explanation:
        "John presents Christ as the true Light who came into the world and brought grace and truth.",
    },
  ],

  "day-003": [
    {
      id: "day-003-q1",
      type: "multiple-choice",
      passage: "Genesis 5:28–32",
      passageId: "genesis-day-003",
      question: "Who was Noah's father?",
      options: ["Enoch", "Lamech", "Methuselah", "Jared"],
      correctAnswer: "Lamech",
      explanation:
        "Genesis 5 identifies Lamech as Noah's father.",
    },
    {
      id: "day-003-q2",
      type: "fill",
      passage: "Genesis 6:5–9",
      passageId: "genesis-day-003",
      question:
        "Complete the statement: But Noah found ______ in the eyes of the LORD.",
      acceptedAnswers: ["grace", "the grace"],
      displayAnswer: "Grace",
      explanation:
        "Genesis 6:8 highlights Noah finding grace in God's eyes.",
    },
    {
      id: "day-003-q3",
      type: "multiple-choice",
      passage: "Psalm 29:3–4",
      passageId: "psalms-day-003",
      question:
        "What does the voice of the LORD demonstrate in Psalm 29?",
      options: [
        "Human authority",
        "The power and majesty of God",
        "The weakness of creation",
        "The wisdom of kings",
      ],
      correctAnswer: "The power and majesty of God",
      explanation:
        "Psalm 29 celebrates God's powerful voice and authority over creation.",
    },
    {
      id: "day-003-q4",
      type: "multiple-choice",
      passage: "1 Peter 3:20–21",
      passageId: "peter-day-003",
      question:
        "How many people were saved through the water in Noah's account?",
      options: ["Four", "Six", "Eight", "Twelve"],
      correctAnswer: "Eight",
      explanation:
        "Peter refers to eight people being saved through water in the days of Noah.",
    },
  ],

  "day-004": [
    {
      id: "day-004-q1",
      type: "multiple-choice",
      passage: "Genesis 8:20–22",
      passageId: "genesis-day-004",
      question:
        "What did Noah do immediately after leaving the ark?",
      options: [
        "Built a city",
        "Built an altar to the LORD",
        "Returned to his former home",
        "Made a covenant with his sons",
      ],
      correctAnswer: "Built an altar to the LORD",
      explanation:
        "Noah responded to God's preservation by building an altar and offering sacrifices.",
    },
    {
      id: "day-004-q2",
      type: "fill",
      passage: "Genesis 9:8–13",
      passageId: "genesis-day-004",
      question:
        "What sign did God place in the cloud as a covenant with the earth?",
      acceptedAnswers: ["rainbow", "the rainbow"],
      displayAnswer: "Rainbow",
      explanation:
        "God established the rainbow as the sign of His covenant with Noah and every living creature.",
    },
    {
      id: "day-004-q3",
      type: "multiple-choice",
      passage: "Psalm 104:24–30",
      passageId: "psalms-day-004",
      question:
        "What does Psalm 104 reveal about God's relationship with creation?",
      options: [
        "He abandoned it after creation",
        "He continually sustains it",
        "It operates independently of Him",
        "Only humanity depends on Him",
      ],
      correctAnswer: "He continually sustains it",
      explanation:
        "Psalm 104 celebrates God's ongoing provision and sustaining care for creation.",
    },
    {
      id: "day-004-q4",
      type: "multiple-choice",
      passage: "Luke 17:26–27",
      passageId: "luke-day-004",
      question:
        "What historical period did Jesus refer to when teaching about readiness?",
      options: [
        "The days of Abraham",
        "The days of Moses",
        "The days of Noah",
        "The days of David",
      ],
      correctAnswer: "The days of Noah",
      explanation:
        "Jesus used the days of Noah to illustrate how people can remain occupied with ordinary life without recognising coming judgement.",
    },
  ],

  "day-005": [
    {
      id: "day-005-q1",
      type: "multiple-choice",
      passage: "Genesis 10:1",
      passageId: "genesis-day-005",
      question:
        "Whose generations are introduced in Genesis 10?",
      options: [
        "Adam's sons",
        "Noah's sons",
        "Abraham's sons",
        "Jacob's sons",
      ],
      correctAnswer: "Noah's sons",
      explanation:
        "Genesis 10 records the generations of Shem, Ham and Japheth, Noah's sons.",
    },
    {
      id: "day-005-q2",
      type: "fill",
      passage: "Genesis 11:1–9",
      passageId: "genesis-day-005",
      question:
        "What was the name of the place where God confused the language of the people?",
      acceptedAnswers: ["babel", "the tower of babel"],
      displayAnswer: "Babel",
      explanation:
        "The place was called Babel because the LORD confused the language of the whole earth there.",
    },
    {
      id: "day-005-q3",
      type: "multiple-choice",
      passage: "Psalm 33:10–11",
      passageId: "psalms-day-005",
      question:
        "What happens to the counsel of the LORD?",
      options: [
        "It changes with human opinion",
        "It stands for ever",
        "It depends on earthly kings",
        "It eventually disappears",
      ],
      correctAnswer: "It stands for ever",
      explanation:
        "Psalm 33 contrasts temporary human plans with God's enduring counsel.",
    },
    {
      id: "day-005-q4",
      type: "fill",
      passage: "Acts 17:26–27",
      passageId: "acts-day-005",
      question:
        "According to Paul, what did God determine for the nations?",
      acceptedAnswers: [
        "the times and boundaries",
        "times and boundaries",
        "the times and the boundaries",
      ],
      displayAnswer: "The times and boundaries",
      explanation:
        "Acts 17 teaches that God determined the times and boundaries of the nations.",
    },
  ],

  "day-006": [
    {
      id: "day-006-q1",
      type: "multiple-choice",
      passage: "Genesis 12:1–3",
      passageId: "genesis-day-006",
      question:
        "What did God instruct Abram to leave?",
      options: [
        "His country, kindred and father's house",
        "Only his possessions",
        "His wife and servants",
        "The land of Canaan",
      ],
      correctAnswer: "His country, kindred and father's house",
      explanation:
        "God called Abram to leave his country, family connections and father's house for a land He would show him.",
    },
    {
      id: "day-006-q2",
      type: "fill",
      passage: "Genesis 13:14–17",
      passageId: "genesis-day-006",
      question:
        "What did God tell Abram to look towards after Lot separated from him?",
      acceptedAnswers: [
        "north south east and west",
        "the north the south the east and the west",
        "northward southward eastward and westward",
      ],
      displayAnswer: "North, south, east and west",
      explanation:
        "God instructed Abram to look in every direction and promised him and his descendants the land.",
    },
    {
      id: "day-006-q3",
      type: "multiple-choice",
      passage: "Psalm 105:8–11",
      passageId: "psalms-day-006",
      question:
        "What did God remember in His dealings with Abraham?",
      options: [
        "His covenant",
        "His wealth",
        "His military victories",
        "His political influence",
      ],
      correctAnswer: "His covenant",
      explanation:
        "Psalm 105 remembers God's covenant and His faithfulness to Abraham and his descendants.",
    },
    {
      id: "day-006-q4",
      type: "multiple-choice",
      passage: "Hebrews 11:8–10",
      passageId: "hebrews-day-006",
      question:
        "Why did Abraham go out when God called him?",
      options: [
        "He already knew the destination",
        "He obeyed by faith",
        "He wanted to become wealthy",
        "He was escaping a war",
      ],
      correctAnswer: "He obeyed by faith",
      explanation:
        "Hebrews 11 highlights Abraham's faith because he obeyed God's call without knowing exactly where he was going.",
    },
  ],

  "day-007": [
    {
      id: "day-007-q1",
      type: "multiple-choice",
      passage: "Genesis 15:1–6",
      passageId: "genesis-day-007",
      question:
        "What was Abraham's response to God's promise?",
      options: [
        "He believed the LORD",
        "He rejected the promise",
        "He immediately left Canaan",
        "He asked Lot to decide",
      ],
      correctAnswer: "He believed the LORD",
      explanation:
        "Genesis 15:6 says Abraham believed the LORD, and it was counted to him for righteousness.",
    },
    {
      id: "day-007-q2",
      type: "fill",
      passage: "Genesis 16:1–4",
      passageId: "genesis-day-007",
      question:
        "What was the name of Sarai's Egyptian handmaid?",
      acceptedAnswers: ["hagar"],
      displayAnswer: "Hagar",
      explanation:
        "Genesis 16 identifies Hagar as Sarai's Egyptian handmaid.",
    },
    {
      id: "day-007-q3",
      type: "multiple-choice",
      passage: "Genesis 17:1–8",
      passageId: "genesis-day-007",
      question:
        "What new name did God give Abram?",
      options: ["Isaac", "Israel", "Abraham", "Jacob"],
      correctAnswer: "Abraham",
      explanation:
        "God changed Abram's name to Abraham as part of confirming His covenant promise.",
    },
    {
      id: "day-007-q4",
      type: "multiple-choice",
      passage: "Romans 4:3–5",
      passageId: "romans-day-007",
      question:
        "According to Romans 4, how was Abraham counted righteous?",
      options: [
        "Through his wealth",
        "Through his works alone",
        "Through believing God",
        "Through his family background",
      ],
      correctAnswer: "Through believing God",
      explanation:
        "Paul uses Abraham to explain that righteousness is credited through faith, not earned as a wage for works.",
    },
  ],

  ...QUESTIONS_008_014,
  ...QUESTIONS_015_021,
  ...QUESTIONS_022_028,
  ...QUESTIONS_029_035,
  ...QUESTIONS_036_042,
  ...QUESTIONS_043_049,
  ...QUESTIONS_050_056,
  ...QUESTIONS_057_063,
  ...QUESTIONS_064_070,
};

export function getAssessmentQuestions(
  dayId: string
): AssessmentQuestion[] {
  return ASSESSMENT_QUESTIONS[dayId] ?? [];
}
