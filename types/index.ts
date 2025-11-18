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
  audioUrl?: string; // For voice journaling
  transcript?: string; // Auto-generated transcript
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  sessionId?: string; // Group messages into sessions
  tags?: string[]; // e.g., ["grief", "boundaries", "emergency"]
  audioUrl?: string; // For voice messages
};

export type Script = {
  id: string;
  title: string;
  category:
    | "co-parenting"
    | "legal"
    | "emotional"
    | "boundaries"
    | "self-care"
    | "communication"
    | "financial";
  situation: string;
  script: string;
  tags?: string[];
  favorite?: boolean;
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
  currentProgramId?: string;
  completedPrograms: string[];
};

// AI Conversation & Memory Types
export type ConversationSession = {
  id: string;
  startTime: string;
  endTime?: string;
  goal?: string; // e.g., "process grief", "set boundaries"
  messageCount: number;
  tags: string[];
  summary?: string; // AI-generated summary
};

export type UserMemory = {
  userId: string;
  facts: UserFact[]; // Structured facts about the user
  lastUpdated: string;
};

export type UserFact = {
  id: string;
  category: "personal" | "relationship" | "legal" | "children" | "goals";
  key: string; // e.g., "ex_name", "num_children", "custody_arrangement"
  value: string;
  confidence: number; // 0-1, how certain we are
  source: string; // Which conversation/journal entry this came from
  createdAt: string;
  updatedAt: string;
};

// Healing Programs Types
export type Program = {
  id: string;
  title: string;
  description: string;
  duration: number; // days
  category: "healing" | "co-parenting" | "self-care" | "boundaries";
  difficulty: "beginner" | "intermediate" | "advanced";
  days: ProgramDay[];
  coverImage?: string;
  isPremium: boolean;
};

export type ProgramDay = {
  dayNumber: number;
  title: string;
  description: string;
  steps: ProgramStep[];
  estimatedMinutes: number;
};

export type ProgramStep = {
  id: string;
  type: "lesson" | "exercise" | "journal" | "meditation" | "video" | "audio";
  title: string;
  content: string;
  mediaUrl?: string;
  duration?: number; // minutes
  completed?: boolean;
};

export type UserProgramProgress = {
  programId: string;
  startDate: string;
  currentDay: number;
  completedSteps: string[]; // step IDs
  lastAccessedDate: string;
  completed: boolean;
};

// Co-Parenting Types
export type CoParentingEvent = {
  id: string;
  type: "exchange" | "overnight" | "travel" | "appointment" | "other";
  date: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  notes?: string;
  tags?: string[]; // e.g., ["late", "conflict", "smooth"]
  children?: string[]; // Which children involved
};

export type CoParentingInteraction = {
  id: string;
  date: string;
  type: "text" | "email" | "call" | "in-person";
  topic: string;
  sentiment: "positive" | "neutral" | "negative" | "conflict";
  outcome?: string;
  notes?: string;
};

// Live Sessions & Community Types
export type LiveSession = {
  id: string;
  title: string;
  description: string;
  hostName: string;
  startTime: string;
  duration: number; // minutes
  joinUrl: string;
  category: "healing" | "co-parenting" | "legal" | "wellness";
  maxParticipants?: number;
  isPremium: boolean;
};

export type CommunityStory = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: "success" | "insight" | "tip" | "milestone";
  author: string; // Anonymized
  publishedAt: string;
  tags: string[];
  featured: boolean;
};

// Legal & Financial Types
export type LegalChecklist = {
  id: string;
  region: string; // e.g., "US-CA", "US-NY"
  category: "divorce" | "custody" | "property" | "support";
  items: LegalChecklistItem[];
};

export type LegalChecklistItem = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: "high" | "medium" | "low";
  resources?: string[]; // URLs or document names
};

export type FinancialEntry = {
  id: string;
  category: "asset" | "debt" | "income" | "expense";
  name: string;
  amount: number;
  notes?: string;
  date: string;
};

// Analytics & Insights Types
export type WeeklyInsight = {
  id: string;
  weekStart: string;
  weekEnd: string;
  moodTrend: "improving" | "stable" | "declining";
  contactEvents: number;
  checkInStreak: number;
  completedTasks: number;
  journalEntries: number;
  aiSessions: number;
  insights: string[]; // Key takeaways
  recommendations: InsightRecommendation[];
};

export type InsightRecommendation = {
  id: string;
  type: "program" | "script" | "ai_session" | "resource";
  title: string;
  description: string;
  targetId?: string; // ID of program/script to link to
  priority: number; // 1-5
};

// Subscription & Entitlements Types
export type Subscription = {
  userId: string;
  tier: "free" | "weekly" | "monthly" | "annual" | "lifetime";
  status: "active" | "trial" | "expired" | "cancelled";
  startDate: string;
  endDate?: string;
  trialEndDate?: string;
  autoRenew: boolean;
};

export type Entitlement = {
  aiUnlimited: boolean;
  voiceAI: boolean;
  allPrograms: boolean;
  liveSessions: boolean;
  advancedInsights: boolean;
  coParentingTools: boolean;
  prioritySupport: boolean;
};
