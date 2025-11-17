import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task, JournalEntry, ChatMessage, UserProgress, Script } from "@/types";

const KEYS = {
  TASKS: "@anchor_tasks",
  JOURNAL: "@anchor_journal",
  CHAT_HISTORY: "@anchor_chat",
  USER_PROGRESS: "@anchor_progress",
  SCRIPTS: "@anchor_scripts",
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
      return data
        ? JSON.parse(data)
        : {
            currentDay: 1,
            startDate: new Date().toISOString(),
            checkInStreak: 0,
            completedTasks: [],
            totalJournalEntries: 0,
          };
    } catch (error) {
      console.error("Error loading progress:", error);
      return {
        currentDay: 1,
        startDate: new Date().toISOString(),
        checkInStreak: 0,
        completedTasks: [],
        totalJournalEntries: 0,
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
    },
    {
      id: "2",
      title: "Practice Self-Compassion",
      description: "Write down 3 things you appreciate about yourself",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
    },
    {
      id: "3",
      title: "Physical Movement",
      description: "Take a 15-minute walk or gentle exercise",
      completed: false,
      day: 1,
      createdAt: new Date().toISOString(),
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
      title: "Discussing Custody Schedule Changes",
      category: "co-parenting",
      situation: "When proposing a change to the custody schedule",
      script:
        "I'd like to discuss a potential adjustment to our custody schedule. I'm proposing [specific change] because [reason that benefits the children]. I'm open to your thoughts and finding a solution that works for everyone.",
    },
    {
      id: "3",
      title: "Responding to Emotional Manipulation",
      category: "emotional",
      situation: "When facing guilt-tripping or emotional pressure",
      script:
        "I understand this is difficult for both of us. I need to focus on what's healthiest for me right now. I'm not able to [what they're asking], and I need you to respect that decision.",
    },
    {
      id: "4",
      title: "Communicating with Your Lawyer",
      category: "legal",
      situation: "Providing updates or asking questions about your case",
      script:
        "I wanted to update you on [situation]. I have concerns about [specific issue]. Could you help me understand my options and what steps I should take next?",
    },
  ];
}
