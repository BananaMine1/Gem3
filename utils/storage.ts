import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Task,
  JournalEntry,
  ChatMessage,
  UserProgress,
  Script,
  NoContactStreak,
  ConversationSession,
  UserMemory,
  Program,
  UserProgramProgress,
  CoParentingEvent,
  CoParentingInteraction,
  LiveSession,
  CommunityStory,
  LegalChecklist,
  FinancialEntry,
  WeeklyInsight,
  Subscription,
  Entitlement,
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
  CONVERSATION_SESSIONS: "@anchor_conversation_sessions",
  USER_MEMORY: "@anchor_user_memory",
  PROGRAMS: "@anchor_programs",
  PROGRAM_PROGRESS: "@anchor_program_progress",
  COPARENTING_EVENTS: "@anchor_coparenting_events",
  COPARENTING_INTERACTIONS: "@anchor_coparenting_interactions",
  LIVE_SESSIONS: "@anchor_live_sessions",
  COMMUNITY_STORIES: "@anchor_community_stories",
  LEGAL_CHECKLISTS: "@anchor_legal_checklists",
  FINANCIAL_ENTRIES: "@anchor_financial_entries",
  WEEKLY_INSIGHTS: "@anchor_weekly_insights",
  SUBSCRIPTION: "@anchor_subscription",
  ENTITLEMENTS: "@anchor_entitlements",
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
            completedPrograms: [],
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
        completedPrograms: [],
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

  // Conversation Sessions
  async getConversationSessions(): Promise<ConversationSession[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.CONVERSATION_SESSIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading conversation sessions:", error);
      return [];
    }
  },

  async saveConversationSessions(
    sessions: ConversationSession[],
  ): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.CONVERSATION_SESSIONS,
        JSON.stringify(sessions),
      );
    } catch (error) {
      console.error("Error saving conversation sessions:", error);
    }
  },

  // User Memory
  async getUserMemory(): Promise<UserMemory> {
    try {
      const data = await AsyncStorage.getItem(KEYS.USER_MEMORY);
      return data
        ? JSON.parse(data)
        : {
            userId: "local_user",
            facts: [],
            lastUpdated: new Date().toISOString(),
          };
    } catch (error) {
      console.error("Error loading user memory:", error);
      return {
        userId: "local_user",
        facts: [],
        lastUpdated: new Date().toISOString(),
      };
    }
  },

  async saveUserMemory(memory: UserMemory): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.USER_MEMORY, JSON.stringify(memory));
    } catch (error) {
      console.error("Error saving user memory:", error);
    }
  },

  // Programs
  async getPrograms(): Promise<Program[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.PROGRAMS);
      return data ? JSON.parse(data) : getDefaultPrograms();
    } catch (error) {
      console.error("Error loading programs:", error);
      return getDefaultPrograms();
    }
  },

  async savePrograms(programs: Program[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.PROGRAMS, JSON.stringify(programs));
    } catch (error) {
      console.error("Error saving programs:", error);
    }
  },

  async getProgramProgress(): Promise<UserProgramProgress[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.PROGRAM_PROGRESS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading program progress:", error);
      return [];
    }
  },

  async saveProgramProgress(progress: UserProgramProgress[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.PROGRAM_PROGRESS,
        JSON.stringify(progress),
      );
    } catch (error) {
      console.error("Error saving program progress:", error);
    }
  },

  // Co-Parenting
  async getCoParentingEvents(): Promise<CoParentingEvent[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.COPARENTING_EVENTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading co-parenting events:", error);
      return [];
    }
  },

  async saveCoParentingEvents(events: CoParentingEvent[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.COPARENTING_EVENTS,
        JSON.stringify(events),
      );
    } catch (error) {
      console.error("Error saving co-parenting events:", error);
    }
  },

  async getCoParentingInteractions(): Promise<CoParentingInteraction[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.COPARENTING_INTERACTIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading co-parenting interactions:", error);
      return [];
    }
  },

  async saveCoParentingInteractions(
    interactions: CoParentingInteraction[],
  ): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.COPARENTING_INTERACTIONS,
        JSON.stringify(interactions),
      );
    } catch (error) {
      console.error("Error saving co-parenting interactions:", error);
    }
  },

  // Live Sessions
  async getLiveSessions(): Promise<LiveSession[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.LIVE_SESSIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading live sessions:", error);
      return [];
    }
  },

  async saveLiveSessions(sessions: LiveSession[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.LIVE_SESSIONS, JSON.stringify(sessions));
    } catch (error) {
      console.error("Error saving live sessions:", error);
    }
  },

  // Community Stories
  async getCommunityStories(): Promise<CommunityStory[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.COMMUNITY_STORIES);
      return data ? JSON.parse(data) : getDefaultCommunityStories();
    } catch (error) {
      console.error("Error loading community stories:", error);
      return getDefaultCommunityStories();
    }
  },

  async saveCommunityStories(stories: CommunityStory[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.COMMUNITY_STORIES,
        JSON.stringify(stories),
      );
    } catch (error) {
      console.error("Error saving community stories:", error);
    }
  },

  // Legal & Financial
  async getLegalChecklists(): Promise<LegalChecklist[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.LEGAL_CHECKLISTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading legal checklists:", error);
      return [];
    }
  },

  async saveLegalChecklists(checklists: LegalChecklist[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.LEGAL_CHECKLISTS,
        JSON.stringify(checklists),
      );
    } catch (error) {
      console.error("Error saving legal checklists:", error);
    }
  },

  async getFinancialEntries(): Promise<FinancialEntry[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.FINANCIAL_ENTRIES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading financial entries:", error);
      return [];
    }
  },

  async saveFinancialEntries(entries: FinancialEntry[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.FINANCIAL_ENTRIES,
        JSON.stringify(entries),
      );
    } catch (error) {
      console.error("Error saving financial entries:", error);
    }
  },

  // Insights
  async getWeeklyInsights(): Promise<WeeklyInsight[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.WEEKLY_INSIGHTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading weekly insights:", error);
      return [];
    }
  },

  async saveWeeklyInsights(insights: WeeklyInsight[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.WEEKLY_INSIGHTS,
        JSON.stringify(insights),
      );
    } catch (error) {
      console.error("Error saving weekly insights:", error);
    }
  },

  // Subscription & Entitlements
  async getSubscription(): Promise<Subscription> {
    try {
      const data = await AsyncStorage.getItem(KEYS.SUBSCRIPTION);
      return data
        ? JSON.parse(data)
        : {
            userId: "local_user",
            tier: "free",
            status: "active",
            startDate: new Date().toISOString(),
            autoRenew: false,
          };
    } catch (error) {
      console.error("Error loading subscription:", error);
      return {
        userId: "local_user",
        tier: "free",
        status: "active",
        startDate: new Date().toISOString(),
        autoRenew: false,
      };
    }
  },

  async saveSubscription(subscription: Subscription): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.SUBSCRIPTION,
        JSON.stringify(subscription),
      );
    } catch (error) {
      console.error("Error saving subscription:", error);
    }
  },

  async getEntitlements(): Promise<Entitlement> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ENTITLEMENTS);
      return data
        ? JSON.parse(data)
        : {
            aiUnlimited: false,
            voiceAI: false,
            allPrograms: false,
            liveSessions: false,
            advancedInsights: false,
            coParentingTools: false,
            prioritySupport: false,
          };
    } catch (error) {
      console.error("Error loading entitlements:", error);
      return {
        aiUnlimited: false,
        voiceAI: false,
        allPrograms: false,
        liveSessions: false,
        advancedInsights: false,
        coParentingTools: false,
        prioritySupport: false,
      };
    }
  },

  async saveEntitlements(entitlements: Entitlement): Promise<void> {
    try {
      await AsyncStorage.setItem(
        KEYS.ENTITLEMENTS,
        JSON.stringify(entitlements),
      );
    } catch (error) {
      console.error("Error saving entitlements:", error);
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

function getDefaultPrograms(): Program[] {
  return [
    {
      id: "healing-foundations",
      title: "Healing Foundations",
      description:
        "A 30-day journey to build emotional resilience and establish healthy routines after separation",
      duration: 30,
      category: "healing",
      difficulty: "beginner",
      isPremium: false,
      days: [
        {
          dayNumber: 1,
          title: "Understanding Your Journey",
          description: "Learn about the healing process and what to expect",
          estimatedMinutes: 20,
          steps: [
            {
              id: "hf-1-1",
              type: "lesson",
              title: "The Healing Timeline",
              content:
                "Healing from separation is not linear. You'll have good days and difficult days, and that's completely normal. This program will help you navigate both.",
            },
            {
              id: "hf-1-2",
              type: "journal",
              title: "Where I Am Today",
              content:
                "Write about where you are right now in your journey. What brought you here? What do you hope to gain?",
            },
          ],
        },
        {
          dayNumber: 2,
          title: "Building Your Support System",
          description: "Identify and strengthen your support network",
          estimatedMinutes: 25,
          steps: [
            {
              id: "hf-2-1",
              type: "lesson",
              title: "The Power of Connection",
              content:
                "Research shows that social support is one of the strongest predictors of healing after separation. Let's identify who's in your corner.",
            },
            {
              id: "hf-2-2",
              type: "exercise",
              title: "Support Circle Map",
              content:
                "Create a map of your support system. Who can you call at 2am? Who makes you laugh? Who gives practical help?",
            },
          ],
        },
      ],
    },
    {
      id: "boundaries-mastery",
      title: "Boundaries Mastery",
      description:
        "Learn to set and maintain healthy boundaries with your ex and others",
      duration: 21,
      category: "boundaries",
      difficulty: "intermediate",
      isPremium: true,
      days: [
        {
          dayNumber: 1,
          title: "Understanding Boundaries",
          description: "What boundaries are and why they matter",
          estimatedMinutes: 15,
          steps: [
            {
              id: "bm-1-1",
              type: "lesson",
              title: "Boundaries 101",
              content:
                "Boundaries are not walls - they're guidelines for how you want to be treated. They protect your energy, time, and emotional wellbeing.",
            },
          ],
        },
      ],
    },
    {
      id: "coparenting-success",
      title: "Co-Parenting Success",
      description:
        "Navigate co-parenting with confidence and put your children first",
      duration: 30,
      category: "co-parenting",
      difficulty: "intermediate",
      isPremium: true,
      days: [
        {
          dayNumber: 1,
          title: "Co-Parenting Mindset",
          description: "Shift your perspective for successful co-parenting",
          estimatedMinutes: 20,
          steps: [
            {
              id: "cp-1-1",
              type: "lesson",
              title: "Parallel vs. Cooperative Parenting",
              content:
                "Learn about different co-parenting styles and which might work best for your situation.",
            },
          ],
        },
      ],
    },
  ];
}

function getDefaultCommunityStories(): CommunityStory[] {
  return [
    {
      id: "story-1",
      title: "From Despair to Hope: My 90-Day Journey",
      excerpt:
        "Three months ago, I couldn't imagine getting through a single day...",
      content:
        "Three months ago, I couldn't imagine getting through a single day without breaking down. Today, I celebrated 90 days of no contact and I finally feel like myself again. The journey wasn't linear - there were setbacks and hard days - but using Anchor's daily check-ins and AI companion helped me stay accountable to my healing. The turning point was week 6 when I realized I was choosing myself for the first time in years.",
      category: "success",
      author: "Sarah M.",
      publishedAt: new Date(
        Date.now() - 30 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      tags: ["no-contact", "healing", "90-days"],
      featured: true,
    },
    {
      id: "story-2",
      title: "The Boundary That Changed Everything",
      excerpt: "I finally said no to last-minute schedule changes...",
      content:
        "For months, my ex would change our custody schedule with little notice, and I'd scramble to accommodate. It was exhausting and disrespectful. Using one of Anchor's scripts, I finally set a firm boundary: 'I need 48 hours notice for schedule changes.' The first time I enforced it, I felt guilty. But my therapist and the Anchor community reminded me: boundaries aren't mean, they're necessary. Now our exchanges are calmer and more predictable.",
      category: "insight",
      author: "Michael R.",
      publishedAt: new Date(
        Date.now() - 15 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      tags: ["boundaries", "co-parenting"],
      featured: true,
    },
    {
      id: "story-3",
      title: "When You Feel Like Reaching Out",
      excerpt: "Here's what I do when the urge to contact my ex hits...",
      content:
        "The urge to reach out comes in waves. When it hits, I: 1) Open Anchor and talk to the AI companion about what I'm really feeling. 2) Read my journal entries from the hardest days to remember why I'm doing this. 3) Text a friend from my support circle. 4) Go for a walk and listen to a healing meditation. By the time I've done these things, the urge has usually passed. And if it hasn't, I remind myself: I'm not blocking them from my life forever, I'm giving myself space to heal.",
      category: "tip",
      author: "Jennifer L.",
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      tags: ["no-contact", "coping", "urges"],
      featured: false,
    },
    {
      id: "story-4",
      title: "Celebrating Small Wins",
      excerpt: "Today I made it through my daughter's soccer game...",
      content:
        "Today I made it through my daughter's soccer game sitting near my ex without feeling anxious or upset. Six months ago, I would have been a mess. I would have obsessed over what to wear, what to say, whether they'd bring their new partner. Today? I showed up for my kid, cheered her on, and left feeling proud of myself. That's growth. That's healing. And it's worth celebrating.",
      category: "milestone",
      author: "David K.",
      publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      tags: ["co-parenting", "progress", "milestone"],
      featured: false,
    },
  ];
}
