/**
 * Content model of the iOS guide. Text supports two inline marks:
 * `code` between backticks and **bold**.
 */
export type GuideBlock =
  | string
  | { code: string }
  /** Plain-text diagram or template, rendered without syntax colours. */
  | { diagram: string }
  | { list: string[] }
  | { terms: string[][] };

export type GuidePart = { title: string; blocks: GuideBlock[] };

export type GuideLesson = {
  id: string;
  title: string;
  summary: string;
  /** The problem behind the concept and the words needed to follow it. */
  origin: string[];
  /** What the reader can do after the lesson. */
  goal: string;
  /** Comparison for readers coming from React or Java. */
  bridge: string;
  steps: string[];
  /** What the snippet shows and what to look at. */
  example: string;
  code?: string;
  diagram?: string;
  mistake: string;
  exercise: string;
  quiz: { question: string; options: string[]; answer: number; why: string };
  deep: GuidePart[];
  solution: GuideBlock[];
};

export type GuideSection = {
  /** URL segment, e.g. "module-1". */
  id: string;
  phase: 1 | 2 | 3 | 4;
  label: string;
  /** One or two words for the navigation. */
  short: string;
  title: string;
  intro: string;
  /** What to have before starting, and when to move on. */
  requires: string;
  ready: string;
  lessons: GuideLesson[];
  project: string[];
  interview: { question: string; answer: string }[];
};

export type GuideReference = {
  id: string;
  title: string;
  summary: string;
  parts: GuidePart[];
};

export type GuideImportTask = { task: string; module: string; why: string };

/** The whole guide in one language. */
export type Guide = {
  sections: GuideSection[];
  reference: GuideReference[];
  importTasks: GuideImportTask[];
};
