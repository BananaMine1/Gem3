export type Task = {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  day: number;
  createdAt: string;
  rotation?: number;
};

export type JournalEntry = {
  id: string;
  date: string;
  mood: "great" | "good" | "okay" | "difficult" | "struggling";
  content: string;
  prompt?: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
};

export type Script = {
  id: string;
  title: string;
  category: "co-parenting" | "legal" | "emotional" | "boundaries";
  situation: string;
  script: string;
};

export type NoContactStreak = {
  currentStreak: number;
  longestStreak: number;
  lastContactDate?: string;
  streakStartDate: string;
};

export type UserProgress = {
  currentDay: number;
  startDate: string;
  checkInStreak: number;
  lastCheckIn?: string;
  completedTasks: string[];
  totalJournalEntries: number;
  noContactStreak: NoContactStreak;
};
