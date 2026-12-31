
import { DAYS_008_014 } from "./reading-plan-data/days-008-014";
import { DAYS_015_021 } from "./reading-plan-data/days-015-021";
import { DAYS_022_028 } from "./reading-plan-data/days-022-028";
import { DAYS_029_035 } from "./reading-plan-data/days-029-035";
import { DAYS_036_042 } from "./reading-plan-data/days-036-042";
import { DAYS_043_049 } from "./reading-plan-data/days-043-049";
import { DAYS_050_056 } from "./reading-plan-data/days-050-056";
import { DAYS_057_063 } from "./reading-plan-data/days-057-063";
import { DAYS_064_070 } from "./reading-plan-data/days-064-070";

export type ReadingPassage = {
  id: string;
  bookId: string;
  bookName: string;
  reference: string;
  startChapter: number;
  endChapter: number;
  startVerse?: number;
  endVerse?: number;
  testament: "old" | "new";
  connection?: string;
  /** A short Psalm or New Testament passage read alongside the main reading. */
  companion?: boolean;
};

export type AssessmentReference = {
  passageId: string;
  reference: string;
};

export type DailyReading = {
  id: string;
  dayNumber: number;
  title: string;
  theme: string;
  subtitle: string;

  readings: ReadingPassage[];

  overview: string;
  context: string;
  keyLessons: string[];
  connections: string[];

  memoryVerse: {
    reference: string;
    text: string;
    translation: "KJV";
  };

  reflectionQuestions: string[];
  suggestedPrayer: string;

  assessmentReferences: AssessmentReference[];
};

export const READING_PLAN: DailyReading[] = [
  {
    id: "day-001",
    dayNumber: 1,
    title: "The Beginning of Everything",
    theme: "Creation, purpose and the nature of God",
    subtitle:
      "Before everything existed, God was. Discover the beginning of creation and humanity's place within His design.",

    readings: [
      {
        id: "genesis",
        bookId: "genesis",
        bookName: "Genesis",
        reference: "Genesis 1–2",
        startChapter: 1,
        endChapter: 2,
        testament: "old",
      },
      {
        id: "psalms",
        bookId: "psalms",
        bookName: "Psalms",
        reference: "Psalm 8",
        startChapter: 8,
        endChapter: 8,
        testament: "old",
        connection:
          "A reflection on God's majesty and humanity's place in creation.",
      },
      {
        id: "john",
        bookId: "john",
        bookName: "John",
        reference: "John 1:1–5",
        startChapter: 1,
        endChapter: 1,
        startVerse: 1,
        endVerse: 5,
        testament: "new",
        connection:
          "John reveals Christ as the Word who existed before creation.",
      },
    ],

    overview:
      "Creation begins with God. The opening chapters of Genesis reveal His authority, intentionality and goodness. Humanity is created in His image and entrusted with responsibility over creation. John takes us further by revealing that the Word was already present in the beginning.",

    context:
      "Genesis opens the biblical account by presenting God as the Creator of everything. The creation narrative establishes humanity's identity, dignity and responsibility. Psalm 8 responds with wonder at God's attention to humanity, while John 1 reveals the eternal identity of the Word.",

    keyLessons: [
      "God existed before everything and is the source of creation.",
      "Creation reflects God's order, wisdom and goodness.",
      "Human beings possess dignity because they are made in God's image.",
      "Human responsibility over creation is an assignment of stewardship.",
      "Jesus Christ, the Word, was present in the beginning.",
    ],

    connections: [
      "Genesis 1 and John 1 both begin with the language of the beginning.",
      "Psalm 8 reflects on the dignity and responsibility given to humanity in Genesis.",
      "John identifies the Word as divine and active in creation.",
    ],

    memoryVerse: {
      reference: "Genesis 1:1",
      text: "In the beginning God created the heaven and the earth.",
      translation: "KJV",
    },

    reflectionQuestions: [
      "What does creation reveal about the character of God?",
      "What does being made in God's image mean for how you see yourself?",
      "How can you demonstrate responsible stewardship in your everyday life?",
      "What does John 1 teach you about the identity of Jesus?",
    ],

    suggestedPrayer:
      "Father, thank You for being the Creator of all things. Help me understand Your nature, recognise the purpose You have given me and walk daily in the identity You have established for me. Open my heart to understand Your Word through the Holy Spirit. Amen.",

    assessmentReferences: [
      { passageId: "genesis", reference: "Genesis 1:1" },
      { passageId: "genesis", reference: "Genesis 1:26–27" },
      { passageId: "psalms", reference: "Psalm 8:3–6" },
      { passageId: "john", reference: "John 1:1–3" },
    ],
  },

  {
    id: "day-002",
    dayNumber: 2,
    title: "The Garden and the Fall",
    theme: "Obedience, temptation and the consequences of sin",
    subtitle:
      "Explore humanity's first act of disobedience and the beginning of God's unfolding response to sin.",

    readings: [
      {
        id: "genesis-day-002",
        bookId: "genesis",
        bookName: "Genesis",
        reference: "Genesis 3–4",
        startChapter: 3,
        endChapter: 4,
        testament: "old",
      },
      {
        id: "psalms-day-002",
        bookId: "psalms",
        bookName: "Psalms",
        reference: "Psalm 19",
        startChapter: 19,
        endChapter: 19,
        testament: "old",
        connection:
          "Creation and God's Word both reveal His greatness and guidance.",
      },
      {
        id: "john-day-002",
        bookId: "john",
        bookName: "John",
        reference: "John 1:6–18",
        startChapter: 1,
        endChapter: 1,
        startVerse: 6,
        endVerse: 18,
        testament: "new",
        connection:
          "The coming of the true Light introduces God's response to humanity's darkness.",
      },
    ],

    overview:
      "Humanity's relationship with God is disrupted through disobedience. Genesis 3 introduces temptation, shame and separation, while Genesis 4 shows how sin affects relationships and communities. Yet God's purposes do not end with humanity's failure.",

    context:
      "Genesis 3 describes the temptation and disobedience of Adam and Eve. Genesis 4 moves beyond the garden to show the consequences of sin in human relationships through Cain and Abel. Psalm 19 celebrates God's revelation, while John 1 introduces Christ as the true Light.",

    keyLessons: [
      "Temptation often begins by questioning what God has said.",
      "Disobedience affects our relationship with God and others.",
      "Sin can grow beyond an individual choice into destructive behaviour.",
      "God remains concerned about humanity even after disobedience.",
      "Christ is presented as the true Light who brings grace and truth.",
    ],

    connections: [
      "Genesis 3 introduces darkness and humanity's separation from God.",
      "Psalm 19 celebrates the goodness of God's commands and instruction.",
      "John 1 presents Christ as the Light shining in the darkness.",
    ],

    memoryVerse: {
      reference: "Genesis 3:15",
      text: "And I will put enmity between thee and the woman, and between thy seed and her seed; it shall bruise thy head, and thou shalt bruise his heel.",
      translation: "KJV",
    },

    reflectionQuestions: [
      "How did the serpent distort God's instruction?",
      "What changed in Adam and Eve's behaviour after they disobeyed?",
      "What does Cain's story teach about the progression of sin?",
      "How does John 1 help you understand the significance of Christ as the Light?",
    ],

    suggestedPrayer:
      "Father, help me recognise temptation and remain faithful to Your Word. Give me a heart that responds to correction and seeks Your truth. Thank You for the hope revealed through Christ. Amen.",

    assessmentReferences: [
      { passageId: "genesis-day-002", reference: "Genesis 3:1–6" },
      { passageId: "genesis-day-002", reference: "Genesis 4:6–8" },
      { passageId: "psalms-day-002", reference: "Psalm 19:7–11" },
      { passageId: "john-day-002", reference: "John 1:9–14" },
    ],
  },

  {
    id: "day-003",
    dayNumber: 3,
    title: "The Generations of Noah",
    theme: "Human corruption, judgement and grace",
    subtitle:
      "Discover the seriousness of human corruption and the significance of Noah finding favour with God.",

    readings: [
      {
        id: "genesis-day-003",
        bookId: "genesis",
        bookName: "Genesis",
        reference: "Genesis 5–7",
        startChapter: 5,
        endChapter: 7,
        testament: "old",
      },
      {
        id: "psalms-day-003",
        bookId: "psalms",
        bookName: "Psalms",
        reference: "Psalm 29",
        startChapter: 29,
        endChapter: 29,
        testament: "old",
        connection:
          "A celebration of God's power and authority over creation.",
      },
      {
        id: "peter-day-003",
        bookId: "1-peter",
        bookName: "1 Peter",
        reference: "1 Peter 3:18–22",
        startChapter: 3,
        endChapter: 3,
        startVerse: 18,
        endVerse: 22,
        testament: "new",
        connection:
          "Peter refers to Noah and the flood when explaining salvation and baptism.",
      },
    ],

    overview:
      "As humanity grows, wickedness becomes widespread. Genesis traces the generations from Adam to Noah and introduces a world marked by corruption. Noah, however, finds favour with God and receives instructions concerning the ark.",

    context:
      "Genesis 5 records the generations from Adam to Noah. Genesis 6 describes the condition of humanity and God's decision to bring judgement through the flood. Genesis 7 narrates the beginning of that judgement. Peter later uses the flood as part of his teaching about salvation.",

    keyLessons: [
      "Humanity's growth does not automatically mean spiritual progress.",
      "God sees the condition of the human heart.",
      "Noah's obedience stands out in a corrupt generation.",
      "God's judgement and mercy must both be understood within the biblical narrative.",
      "The New Testament revisits Noah's story to explain important truths about salvation.",
    ],

    connections: [
      "Genesis 6 describes the corruption that precedes the flood.",
      "Psalm 29 celebrates God's authority over the waters.",
      "1 Peter 3 refers to Noah's experience when discussing baptism and salvation.",
    ],

    memoryVerse: {
      reference: "Genesis 6:8",
      text: "But Noah found grace in the eyes of the LORD.",
      translation: "KJV",
    },

    reflectionQuestions: [
      "What distinguished Noah in his generation?",
      "What does this passage teach about God's view of human wickedness?",
      "How does Noah's obedience challenge your own walk with God?",
      "Why does Peter refer to Noah when discussing salvation?",
    ],

    suggestedPrayer:
      "Lord, teach me to walk faithfully with You even when the world around me moves in another direction. Give me the grace to obey Your instructions and remain sensitive to Your voice. Amen.",

    assessmentReferences: [
      { passageId: "genesis-day-003", reference: "Genesis 5:28–32" },
      { passageId: "genesis-day-003", reference: "Genesis 6:5–9" },
      { passageId: "psalms-day-003", reference: "Psalm 29:3–4" },
      { passageId: "peter-day-003", reference: "1 Peter 3:20–21" },
    ],
  },

  {
    id: "day-004",
    dayNumber: 4,
    title: "The Flood and the Covenant",
    theme: "Preservation, remembrance and God's faithfulness",
    subtitle:
      "Follow the end of the flood and discover the covenant God establishes with Noah.",

    readings: [
      {
        id: "genesis-day-004",
        bookId: "genesis",
        bookName: "Genesis",
        reference: "Genesis 8–9",
        startChapter: 8,
        endChapter: 9,
        testament: "old",
      },
      {
        id: "psalms-day-004",
        bookId: "psalms",
        bookName: "Psalms",
        reference: "Psalm 104",
        startChapter: 104,
        endChapter: 104,
        testament: "old",
        connection:
          "A poetic celebration of God's sustaining care over creation.",
      },
      {
        id: "luke-day-004",
        bookId: "luke",
        bookName: "Luke",
        reference: "Luke 17:26–27",
        startChapter: 17,
        endChapter: 17,
        startVerse: 26,
        endVerse: 27,
        testament: "new",
        connection:
          "Jesus refers to the days of Noah when teaching about readiness.",
      },
    ],

    overview:
      "The flood recedes, Noah leaves the ark and worships God. God establishes a covenant with Noah and every living creature, using the rainbow as its sign. The story moves from judgement to preservation and a renewed responsibility for humanity.",

    context:
      "Genesis 8 records the recession of the floodwaters and Noah's departure from the ark. Genesis 9 establishes God's covenant and gives further instructions concerning human life. Psalm 104 celebrates God's sustaining power, while Jesus refers to Noah's generation in Luke 17.",

    keyLessons: [
      "God remembers His promises and preserves life.",
      "Worship is an appropriate response to God's faithfulness.",
      "The covenant with Noah includes every living creature.",
      "Human life is treated with dignity and responsibility.",
      "Jesus uses Noah's generation to teach the importance of spiritual readiness.",
    ],

    connections: [
      "Genesis 8–9 describes God's preservation of Noah and the covenant.",
      "Psalm 104 celebrates God's continued care for creation.",
      "Luke 17 recalls the flood as a warning about spiritual readiness.",
    ],

    memoryVerse: {
      reference: "Genesis 9:13",
      text: "I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.",
      translation: "KJV",
    },

    reflectionQuestions: [
      "What did Noah do immediately after leaving the ark?",
      "What was the significance of God's covenant with Noah?",
      "What does God's care for creation teach you?",
      "What does Jesus want His listeners to understand through the days of Noah?",
    ],

    suggestedPrayer:
      "Faithful Father, thank You for Your mercy and the promises You keep. Teach me to remember Your faithfulness, honour the life You have created and live with a heart that is always ready for You. Amen.",

    assessmentReferences: [
      { passageId: "genesis-day-004", reference: "Genesis 8:20–22" },
      { passageId: "genesis-day-004", reference: "Genesis 9:8–13" },
      { passageId: "psalms-day-004", reference: "Psalm 104:24–30" },
      { passageId: "luke-day-004", reference: "Luke 17:26–27" },
    ],
  },

  {
    id: "day-005",
    dayNumber: 5,
    title: "The Nations and the Tower of Babel",
    theme: "Human ambition, unity and dependence on God",
    subtitle:
      "Explore the spread of humanity and the events that lead to the scattering at Babel.",

    readings: [
      {
        id: "genesis-day-005",
        bookId: "genesis",
        bookName: "Genesis",
        reference: "Genesis 10–11",
        startChapter: 10,
        endChapter: 11,
        testament: "old",
      },
      {
        id: "psalms-day-005",
        bookId: "psalms",
        bookName: "Psalms",
        reference: "Psalm 33",
        startChapter: 33,
        endChapter: 33,
        testament: "old",
        connection:
          "A reminder that human plans remain subject to God's purposes.",
      },
      {
        id: "acts-day-005",
        bookId: "acts",
        bookName: "Acts",
        reference: "Acts 17:24–27",
        startChapter: 17,
        endChapter: 17,
        startVerse: 24,
        endVerse: 27,
        testament: "new",
        connection:
          "Paul explains God's sovereignty over the nations and humanity's dependence on Him.",
      },
    ],

    overview:
      "Genesis 10 traces the descendants of Noah's sons and the spread of nations. Genesis 11 describes humanity's attempt to build a city and tower for its own name. God confuses their language and scatters them across the earth.",

    context:
      "The genealogies in Genesis 10 establish the spread of Noah's descendants. Genesis 11 then provides an account of Babel. Psalm 33 contrasts human plans with God's enduring purposes, while Acts 17 explains God's relationship with the nations.",

    keyLessons: [
      "Human history and the formation of nations remain within God's sovereignty.",
      "Unity is not automatically righteous when its purpose opposes God.",
      "Pride can disguise itself as collective ambition.",
      "Human plans cannot overturn God's purposes.",
      "All nations and people ultimately depend on their Creator.",
    ],

    connections: [
      "Genesis 10 describes the spread of Noah's descendants.",
      "Genesis 11 explains the scattering associated with Babel.",
      "Psalm 33 contrasts human planning with God's enduring counsel.",
      "Acts 17 teaches that God determines the times and boundaries of nations.",
    ],

    memoryVerse: {
      reference: "Genesis 11:9",
      text: "Therefore is the name of it called Babel; because the LORD did there confound the language of all the earth: and from thence did the LORD scatter them abroad upon the face of all the earth.",
      translation: "KJV",
    },

    reflectionQuestions: [
      "Why did the people decide to build the tower?",
      "What was wrong with the ambition expressed at Babel?",
      "How does Psalm 33 help you understand human plans?",
      "What does Acts 17 teach about God's relationship with different nations?",
    ],

    suggestedPrayer:
      "Lord, help me examine the motives behind my ambitions. Teach me to pursue goals that honour You rather than seeking recognition for myself. Remind me that every nation and every person depends on You. Amen.",

    assessmentReferences: [
      { passageId: "genesis-day-005", reference: "Genesis 10:1" },
      { passageId: "genesis-day-005", reference: "Genesis 11:1–9" },
      { passageId: "psalms-day-005", reference: "Psalm 33:10–11" },
      { passageId: "acts-day-005", reference: "Acts 17:26–27" },
    ],
  },

  {
    id: "day-006",
    dayNumber: 6,
    title: "The Call of Abraham",
    theme: "Faith, obedience and the beginning of a promise",
    subtitle:
      "Follow Abram's journey of faith as God calls him to leave his homeland and trust an unfamiliar future.",

    readings: [
      {
        id: "genesis-day-006",
        bookId: "genesis",
        bookName: "Genesis",
        reference: "Genesis 12–14",
        startChapter: 12,
        endChapter: 14,
        testament: "old",
      },
      {
        id: "psalms-day-006",
        bookId: "psalms",
        bookName: "Psalms",
        reference: "Psalm 105:1–15",
        startChapter: 105,
        endChapter: 105,
        startVerse: 1,
        endVerse: 15,
        testament: "old",
        connection:
          "A remembrance of God's covenant dealings with Abraham.",
      },
      {
        id: "hebrews-day-006",
        bookId: "hebrews",
        bookName: "Hebrews",
        reference: "Hebrews 11:8–10",
        startChapter: 11,
        endChapter: 11,
        startVerse: 8,
        endVerse: 10,
        testament: "new",
        connection:
          "Abraham is presented as an example of faith and obedience.",
      },
    ],

    overview:
      "God calls Abram to leave his country and family and journey to a land that He will show him. God makes promises concerning land, descendants and blessing. Abram's journey includes moments of faith, uncertainty, conflict and dependence on God's protection.",

    context:
      "After the account of Babel, Genesis turns to Abram and God's covenant purposes. Genesis 12 records the call and promise. Genesis 13 describes Abram and Lot separating, while Genesis 14 records Abram's rescue of Lot and his encounter with Melchizedek. Hebrews later highlights Abraham's faith.",

    keyLessons: [
      "Faith often requires obedience before every detail is visible.",
      "God's promises are central to Abraham's journey.",
      "Abram's choices reveal both faith and human weakness.",
      "God's purposes are larger than individual comfort.",
      "Abraham's example teaches trust in God's direction.",
    ],

    connections: [
      "Genesis 12 records God's call and promises to Abram.",
      "Psalm 105 remembers God's covenant with Abraham.",
      "Hebrews 11 explains Abraham's obedience through the lens of faith.",
    ],

    memoryVerse: {
      reference: "Genesis 12:2",
      text: "And I will make of thee a great nation, and I will bless thee, and make thy name great; and thou shalt be a blessing:",
      translation: "KJV",
    },

    reflectionQuestions: [
      "What did God ask Abram to leave behind?",
      "What promises did God make to Abram?",
      "What can you learn from Abram's response to God's call?",
      "How does Hebrews 11 describe Abraham's faith?",
    ],

    suggestedPrayer:
      "Father, teach me to trust You even when I cannot see the entire journey ahead. Give me the courage to obey Your Word and the patience to walk according to Your promises. Amen.",

    assessmentReferences: [
      { passageId: "genesis-day-006", reference: "Genesis 12:1–3" },
      { passageId: "genesis-day-006", reference: "Genesis 13:14–17" },
      { passageId: "psalms-day-006", reference: "Psalm 105:8–11" },
      { passageId: "hebrews-day-006", reference: "Hebrews 11:8–10" },
    ],
  },

  {
    id: "day-007",
    dayNumber: 7,
    title: "The Covenant and the Promise",
    theme: "Trusting God's promises",
    subtitle:
      "Discover how God confirms His covenant with Abram and calls him to walk faithfully before Him.",

    readings: [
      {
        id: "genesis-day-007",
        bookId: "genesis",
        bookName: "Genesis",
        reference: "Genesis 15–17",
        startChapter: 15,
        endChapter: 17,
        testament: "old",
      },
      {
        id: "psalms-day-007",
        bookId: "psalms",
        bookName: "Psalms",
        reference: "Psalm 27",
        startChapter: 27,
        endChapter: 27,
        testament: "old",
        connection:
          "A reflection on confidence in God despite uncertainty and opposition.",
      },
      {
        id: "romans-day-007",
        bookId: "romans",
        bookName: "Romans",
        reference: "Romans 4:1–5",
        startChapter: 4,
        endChapter: 4,
        startVerse: 1,
        endVerse: 5,
        testament: "new",
        connection:
          "Paul explains Abraham's righteousness through faith rather than works.",
      },
    ],

    overview:
      "God confirms His covenant with Abram, promises him descendants and establishes circumcision as the covenant sign. Abram and Sarai receive new names, Abraham and Sarah, as the promise moves forward. Romans 4 explains the significance of Abraham's faith.",

    context:
      "Genesis 15 records God's covenant promise to Abram and his response of belief. Genesis 16 describes the birth of Ishmael through Hagar. Genesis 17 confirms the covenant, changes Abram and Sarai's names and introduces circumcision as its sign. Romans 4 explains Abraham's justification through faith.",

    keyLessons: [
      "God's promises do not depend on human ability alone.",
      "Abraham believed God, and his faith was counted as righteousness.",
      "Impatience can lead to decisions with lasting consequences.",
      "God remains faithful while guiding people through imperfect circumstances.",
      "The New Testament uses Abraham's story to explain justification by faith.",
    ],

    connections: [
      "Genesis 15 introduces the covenant and Abraham's belief.",
      "Genesis 16 records the consequences of trying to secure the promise through human planning.",
      "Genesis 17 confirms the covenant and establishes its sign.",
      "Romans 4 explains the theological significance of Abraham's faith.",
    ],

    memoryVerse: {
      reference: "Genesis 15:6",
      text: "And he believed in the LORD; and he counted it to him for righteousness.",
      translation: "KJV",
    },

    reflectionQuestions: [
      "What did Abraham believe God concerning?",
      "Why is Genesis 15:6 significant to the Christian understanding of faith?",
      "What can the account of Hagar teach about impatience?",
      "How does Romans 4 explain the relationship between faith and righteousness?",
    ],

    suggestedPrayer:
      "Lord, strengthen my faith in Your promises. Help me wait on You without allowing fear or impatience to direct my decisions. Teach me to understand the righteousness that comes through faith in You. Amen.",

    assessmentReferences: [
      { passageId: "genesis-day-007", reference: "Genesis 15:1–6" },
      { passageId: "genesis-day-007", reference: "Genesis 16:1–4" },
      { passageId: "genesis-day-007", reference: "Genesis 17:1–8" },
      { passageId: "romans-day-007", reference: "Romans 4:3–5" },
    ],
  },

  ...DAYS_008_014,
  ...DAYS_015_021,
  ...DAYS_022_028,
  ...DAYS_029_035,
  ...DAYS_036_042,
  ...DAYS_043_049,
  ...DAYS_050_056,
  ...DAYS_057_063,
  ...DAYS_064_070,
];

export function getReadingDay(dayId: string): DailyReading | undefined {
  return READING_PLAN.find((day) => day.id === dayId);
}

export function getReadingDayByNumber(
  dayNumber: number
): DailyReading | undefined {
  return READING_PLAN.find((day) => day.dayNumber === dayNumber);
}

export function getNextReadingDay(
  dayNumber: number
): DailyReading | undefined {
  return getReadingDayByNumber(dayNumber + 1);
}

export function getPreviousReadingDay(
  dayNumber: number
): DailyReading | undefined {
  return getReadingDayByNumber(dayNumber - 1);
}

export function getReadingPlanLength(): number {
  return 365;
}

export function getReadingPlanCoverage(): number {
  return READING_PLAN.length;
}
