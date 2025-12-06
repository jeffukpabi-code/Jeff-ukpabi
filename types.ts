export enum ClassLevel {
  P1 = "Primary 1",
  P2 = "Primary 2",
  P3 = "Primary 3",
  P4 = "Primary 4",
  P5 = "Primary 5",
  P6 = "Primary 6",
  JSS1 = "JSS 1",
  JSS2 = "JSS 2",
  JSS3 = "JSS 3",
  SS1 = "SS 1",
  SS2 = "SS 2",
  SS3 = "SS 3",
}

export const ACADEMIC_RANKS = [
  { name: "Novice", minXp: 0, color: "text-gray-500", bg: "bg-gray-100" },
  { name: "Junior", minXp: 100, color: "text-green-500", bg: "bg-green-100" },
  { name: "Senior", minXp: 300, color: "text-brand-blue", bg: "bg-blue-100" },
  { name: "Prefect", minXp: 600, color: "text-purple-500", bg: "bg-purple-100" },
  { name: "Scholar", minXp: 1000, color: "text-brand-yellow", bg: "bg-yellow-100" },
  { name: "Professor", minXp: 2000, color: "text-brand-red", bg: "bg-red-100" },
];

export interface LessonCard {
  type: 'theory' | 'quiz' | 'visual';
  title?: string;
  content: string; // Markdown text or Question text
  options?: string[]; // For quiz
  correctAnswer?: number; // For quiz
  explanation?: string; // For immediate feedback
}

export interface UserState {
  xp: number;
  streak: number;
  rankIndex: number;
  hearts: number;
  completedTopics: string[];
  reminderTime?: string;
}

export type View = 'learn' | 'coding' | 'tools' | 'profile';