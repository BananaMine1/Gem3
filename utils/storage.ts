import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Task,
  JournalEntry,
  ChatMessage,
  UserProgress,
  Script,
  NoContactStreak,
} from "@/types";

const KEYS = {
  TASKS: "@anchor_tasks",
  JOURNAL: "@anchor_journal",
  CHAT_HISTORY: "@anchor_chat",
  USER_PROGRESS: "@anchor_progress",
  SCRIPTS: "@anchor_scripts",
  NO_CONTACT_STREAK: "@anchor_no_contact_streak",
  ONBOARDING_COMPLETE: "@anchor_onboarding_complete",
  FOCUS_AREAS: "@anchor_focus_areas",
};

export const storage = {
  async getTasks(): Promise<Task[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.TASKS);
      return data ? JSON.parse(data) : getDefaultTasks();
    } catch (error) {
      console.error("Error loading tasks:", error);
      return getDefaultTasks();
    }
  },

  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
    } catch (error) {
      console.error("Error saving tasks:", error);
    }
  },

  async getJournalEntries(): Promise<JournalEntry[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.JOURNAL);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading journal:", error);
      return [];
    }
  },

  async saveJournalEntries(entries: JournalEntry[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.JOURNAL, JSON.stringify(entries));
    } catch (error) {
      console.error("Error saving journal:", error);
    }
  },

  async getChatHistory(): Promise<ChatMessage[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.CHAT_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading chat:", error);
      return [];
    }
  },

  async saveChatHistory(messages: ChatMessage[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(messages));
    } catch (error) {
      console.error("Error saving chat:", error);
    }
  },

  async getUserProgress(): Promise<UserProgress> {
    try {
      const data = await AsyncStorage.getItem(KEYS.USER_PROGRESS);
      const noContactStreak = await this.getNoContactStreak();
      return data
        ? { ...JSON.parse(data), noContactStreak }
        : {
            currentDay: 1,
            startDate: new Date().toISOString(),
            checkInStreak: 0,
            completedTasks: [],
            totalJournalEntries: 0,
            noContactStreak,
          };
    } catch (error) {
      console.error("Error loading progress:", error);
      const noContactStreak = await this.getNoContactStreak();
      return {
        currentDay: 1,
        startDate: new Date().toISOString(),
        checkInStreak: 0,
        completedTasks: [],
        totalJournalEntries: 0,
        noContactStreak,
      };
    }
  },

  async saveUserProgress(progress: UserProgress): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.USER_PROGRESS, JSON.stringify(progress));
    } catch (error) {
      console.error("Error saving progress:", error);
    }
  },

  async getScripts(): Promise<Script[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.SCRIPTS);
      return data ? JSON.parse(data) : getDefaultScripts();
    } catch (error) {
      console.error("Error loading scripts:", error);
      return getDefaultScripts();
    }
  },

  async getNoContactStreak(): Promise<NoContactStreak> {
    try {
      const data = await AsyncStorage.getItem(KEYS.NO_CONTACT_STREAK);
      return data
        ? JSON.parse(data)
        : {
            currentStreak: 0,
            longestStreak: 0,
            streakStartDate: new Date().toISOString(),
          };
    } catch (error) {
      console.error("Error loading no-contact streak:", error);
      return {
        currentStreak: 0,
        longestStreak: 0,
        streakStartDate: new Date().toISOString(),
      };
    }
  },

  async saveNoContactStreak(streak: NoContactStreak): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.NO_CONTACT_STREAK,
        JSON.stringify(streak),
      );
    } catch (error) {
      console.error("Error saving no-contact streak:", error);
    }
  },

  async hasCompletedOnboarding(): Promise<boolean> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
      return data === "true";
    } catch (error) {
      console.error("Error checking onboarding:", error);
      return false;
    }
  },

  async saveOnboardingComplete(complete: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, complete.toString());
    } catch (error) {
      console.error("Error saving onboarding status:", error);
    }
  },

  async getFocusAreas(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.FOCUS_AREAS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading focus areas:", error);
      return [];
    }
  },

  async saveFocusAreas(areas: string[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.FOCUS_AREAS, JSON.stringify(areas));
    } catch (error) {
      console.error("Error saving focus areas:", error);
    }
  },
};

function getDefaultTasks(): Task[] {
  return [
    {
      id: "1",
      title: "Morning Check-In",
      description: "Take a moment to acknowledge how you're feeling today",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 0,
    },
    {
      id: "2",
      title: "Set One Intention",
      description: "Choose a single word or phrase to guide your day",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 0,
    },
    {
      id: "3",
      title: "Gratitude Moment",
      description: "Name three things you're grateful for right now",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 1,
    },
    {
      id: "4",
      title: "Practice Self-Compassion",
      description: "Write down 3 things you appreciate about yourself",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 1,
    },
    {
      id: "5",
      title: "Physical Movement",
      description: "Take a 15-minute walk or gentle exercise",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 2,
    },
    {
      id: "6",
      title: "Boundary Check-In",
      description: "Reflect on one boundary you upheld today",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 2,
    },
    {
      id: "7",
      title: "Stress Release",
      description: "Try 5 minutes of deep breathing or stretching",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 3,
    },
    {
      id: "8",
      title: "Reach Out",
      description: "Send a message to someone who supports you",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 3,
    },
    {
      id: "9",
      title: "Evening Reflection",
      description: "What's one thing you handled well today?",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 4,
    },
    {
      id: "10",
      title: "Tomorrow's Prep",
      description: "Set out one thing to make tomorrow easier",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 4,
    },
    {
      id: "11",
      title: "Digital Detox Hour",
      description: "Put your phone away 1 hour before bed",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 0,
    },
    {
      id: "12",
      title: "Affirm Your Progress",
      description: "Read your affirmation: 'I am healing at my own pace'",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 1,
    },
    {
      id: "13",
      title: "Creative Expression",
      description: "Draw, write, or listen to music for 10 minutes",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
      rotation: 2,
    },
  ];
}

function getDefaultScripts(): Script[] {
  return [
    {
      id: "1",
      title: "Setting Boundaries with Ex-Partner",
      category: "boundaries",
      situation: "When your ex-partner oversteps communication boundaries",
      script:
        "I appreciate you reaching out, but I need to set a boundary. For non-urgent matters, please communicate through [email/text] during [specific hours]. This helps me maintain the space I need right now.",
    },
    {
      id: "2",
      title: "Declining Social Invitations Gracefully",
      category: "boundaries",
      situation: "When you need to protect your energy and say no",
      script:
        "Thank you for thinking of me. I'm focusing on my healing right now and need to keep my schedule light. I hope you understand, and I'd love to reconnect when I'm in a better place.",
    },
    {
      id: "3",
      title: "Protecting Your Personal Time",
      category: "boundaries",
      situation: "When someone expects immediate availability",
      script:
        "I appreciate you reaching out. I'm not available to discuss this right now, but I can get back to you [specific time]. This helps me stay grounded and present.",
    },
    {
      id: "4",
      title: "Setting Financial Boundaries",
      category: "boundaries",
      situation: "When discussing shared expenses or support",
      script:
        "I understand this is important. For financial matters, I'd like to keep everything documented through [email/our lawyers]. This protects both of us and keeps things clear.",
    },
    {
      id: "5",
      title: "Discussing Custody Schedule Changes",
      category: "co-parenting",
      situation: "When proposing a change to the custody schedule",
      script:
        "I'd like to discuss a potential adjustment to our custody schedule. I'm proposing [specific change] because [reason that benefits the children]. I'm open to your thoughts and finding a solution that works for everyone.",
    },
    {
      id: "6",
      title: "Handling Parenting Style Disagreements",
      category: "co-parenting",
      situation: "When you disagree on discipline or routines",
      script:
        "I hear your concerns about [issue]. In my home, I've chosen [approach] because [reason]. I respect that you may do things differently, and I hope we can both support the kids' well-being in our own ways.",
    },
    {
      id: "7",
      title: "Coordinating Holiday Schedules",
      category: "co-parenting",
      situation: "Planning custody during holidays or special events",
      script:
        "I'd like to discuss the holiday schedule for [timeframe]. I'm proposing [plan] so the kids can [benefit]. What are your thoughts, and how can we make this work for everyone?",
    },
    {
      id: "8",
      title: "Responding to Last-Minute Changes",
      category: "co-parenting",
      situation: "When your ex requests an unexpected schedule change",
      script:
        "I understand things come up. Unfortunately, I can't accommodate this change on such short notice. If you need flexibility in the future, please give me [X days] notice so I can plan accordingly.",
    },
    {
      id: "9",
      title: "Responding to Emotional Manipulation",
      category: "emotional",
      situation: "When facing guilt-tripping or emotional pressure",
      script:
        "I understand this is difficult for both of us. I need to focus on what's healthiest for me right now. I'm not able to [what they're asking], and I need you to respect that decision.",
    },
    {
      id: "10",
      title: "Responding to Gaslighting",
      category: "emotional",
      situation: "When someone denies your reality or twists facts",
      script:
        "I hear what you're saying, but that's not how I experienced it. I trust my own perception, and I'm not going to debate this. Let's focus on moving forward constructively.",
    },
    {
      id: "11",
      title: "Staying Calm During Conflict",
      category: "emotional",
      situation: "When a conversation becomes heated",
      script:
        "I can see we're both feeling strongly about this. I need to take a break so I can respond thoughtfully instead of reactively. Let's revisit this [specific time] when we've both had space.",
    },
    {
      id: "12",
      title: "Responding to Blame",
      category: "emotional",
      situation: "When you're being blamed for the relationship ending",
      script:
        "I understand you're hurt, and I take responsibility for my part. This situation is complex, and assigning blame doesn't help either of us heal. I'm focused on moving forward with respect.",
    },
    {
      id: "13",
      title: "Communicating with Your Lawyer",
      category: "legal",
      situation: "Providing updates or asking questions about your case",
      script:
        "I wanted to update you on [situation]. I have concerns about [specific issue]. Could you help me understand my options and what steps I should take next?",
    },
    {
      id: "14",
      title: "Requesting Documentation from Your Lawyer",
      category: "legal",
      situation: "When you need copies of filings or correspondence",
      script:
        "Could you please send me copies of [specific documents]? I'd like to review them carefully and make sure I understand each step. Having everything documented helps me feel more in control of this process.",
    },
  ];
}
