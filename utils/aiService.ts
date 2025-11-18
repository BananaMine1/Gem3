import {
  ChatMessage,
  ConversationSession,
  UserMemory,
  UserFact,
} from "@/types";
import { storage } from "./storage";

const BACKEND_API_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL || "http://localhost:3000";

/**
 * AI Service - Handles advanced AI conversation features
 * including memory, session management, and therapeutic conversation orchestration
 */

// Conversation session management
export const conversationService = {
  async startSession(goal?: string): Promise<ConversationSession> {
    const session: ConversationSession = {
      id: Date.now().toString(),
      startTime: new Date().toISOString(),
      goal,
      messageCount: 0,
      tags: [],
    };

    const sessions = await storage.getConversationSessions();
    await storage.saveConversationSessions([...sessions, session]);

    return session;
  },

  async endSession(
    sessionId: string,
    summary?: string,
  ): Promise<ConversationSession | null> {
    const sessions = await storage.getConversationSessions();
    const sessionIndex = sessions.findIndex((s) => s.id === sessionId);

    if (sessionIndex === -1) return null;

    sessions[sessionIndex].endTime = new Date().toISOString();
    sessions[sessionIndex].summary = summary;

    await storage.saveConversationSessions(sessions);
    return sessions[sessionIndex];
  },

  async updateSessionTags(sessionId: string, tags: string[]): Promise<void> {
    const sessions = await storage.getConversationSessions();
    const sessionIndex = sessions.findIndex((s) => s.id === sessionId);

    if (sessionIndex !== -1) {
      sessions[sessionIndex].tags = [
        ...new Set([...sessions[sessionIndex].tags, ...tags]),
      ];
      await storage.saveConversationSessions(sessions);
    }
  },

  async incrementMessageCount(sessionId: string): Promise<void> {
    const sessions = await storage.getConversationSessions();
    const sessionIndex = sessions.findIndex((s) => s.id === sessionId);

    if (sessionIndex !== -1) {
      sessions[sessionIndex].messageCount += 1;
      await storage.saveConversationSessions(sessions);
    }
  },

  async getCurrentSession(): Promise<ConversationSession | null> {
    const sessions = await storage.getConversationSessions();
    const activeSessions = sessions.filter((s) => !s.endTime);
    return activeSessions.length > 0
      ? activeSessions[activeSessions.length - 1]
      : null;
  },
};

// User memory management
export const memoryService = {
  async getUserMemory(): Promise<UserMemory> {
    return await storage.getUserMemory();
  },

  async addFact(
    fact: Omit<UserFact, "id" | "createdAt" | "updatedAt">,
  ): Promise<UserFact> {
    const memory = await storage.getUserMemory();
    const newFact: UserFact = {
      ...fact,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    memory.facts.push(newFact);
    memory.lastUpdated = new Date().toISOString();

    await storage.saveUserMemory(memory);
    return newFact;
  },

  async updateFact(
    factId: string,
    updates: Partial<Omit<UserFact, "id" | "createdAt">>,
  ): Promise<UserFact | null> {
    const memory = await storage.getUserMemory();
    const factIndex = memory.facts.findIndex((f) => f.id === factId);

    if (factIndex === -1) return null;

    memory.facts[factIndex] = {
      ...memory.facts[factIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    memory.lastUpdated = new Date().toISOString();

    await storage.saveUserMemory(memory);
    return memory.facts[factIndex];
  },

  async deleteFact(factId: string): Promise<boolean> {
    const memory = await storage.getUserMemory();
    const initialLength = memory.facts.length;
    memory.facts = memory.facts.filter((f) => f.id !== factId);

    if (memory.facts.length < initialLength) {
      memory.lastUpdated = new Date().toISOString();
      await storage.saveUserMemory(memory);
      return true;
    }

    return false;
  },

  async getRelevantFacts(
    categories?: UserFact["category"][],
    limit: number = 10,
  ): Promise<UserFact[]> {
    const memory = await storage.getUserMemory();
    let facts = memory.facts;

    if (categories && categories.length > 0) {
      facts = facts.filter((f) => categories.includes(f.category));
    }

    // Sort by confidence and recency
    facts.sort((a, b) => {
      const confidenceDiff = b.confidence - a.confidence;
      if (Math.abs(confidenceDiff) > 0.1) return confidenceDiff;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    return facts.slice(0, limit);
  },
};

// Enhanced chat with memory and context
export async function sendEnhancedChatMessage(
  messages: Array<{ role: string; content: string }>,
  sessionId?: string,
  conversationGoal?: string,
): Promise<{ response: string; tags: string[]; extractedFacts?: UserFact[] }> {
  try {
    // Get relevant user memory
    const relevantFacts = await memoryService.getRelevantFacts(undefined, 5);

    // Build context from memory
    const memoryContext =
      relevantFacts.length > 0
        ? `\n\nUser context: ${relevantFacts.map((f) => `${f.key}: ${f.value}`).join(", ")}`
        : "";

    // Add conversation goal if provided
    const goalContext = conversationGoal
      ? `\n\nConversation goal: ${conversationGoal}`
      : "";

    // Enhance system message with context
    const enhancedMessages = [
      {
        role: "system",
        content: `You are a compassionate AI companion specializing in helping people navigate separation and divorce. You provide emotional support, practical guidance, and help users process their feelings in a safe, non-judgmental space.${memoryContext}${goalContext}`,
      },
      ...messages,
    ];

    // Call backend with enhanced context
    const response = await fetch(`${BACKEND_API_URL}/chat/enhanced`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: enhancedMessages,
        sessionId,
        extractFacts: true, // Request fact extraction
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`);
    }

    const data = await response.json();

    // Update session if provided
    if (sessionId && data.tags) {
      await conversationService.updateSessionTags(sessionId, data.tags);
      await conversationService.incrementMessageCount(sessionId);
    }

    // Store extracted facts if any
    if (data.extractedFacts && data.extractedFacts.length > 0) {
      for (const fact of data.extractedFacts) {
        await memoryService.addFact(fact);
      }
    }

    return {
      response: data.message,
      tags: data.tags || [],
      extractedFacts: data.extractedFacts,
    };
  } catch (error) {
    console.error("Enhanced chat error:", error);
    // Fallback to basic chat
    const basicResponse = await fetch(`${BACKEND_API_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages }),
    });

    if (!basicResponse.ok) {
      throw new Error("Failed to get response from AI");
    }

    const data = await basicResponse.json();
    return {
      response: data.message,
      tags: [],
    };
  }
}

// Conversation template selection
export function selectConversationTemplate(
  userMessage: string,
  recentMessages: ChatMessage[],
): {
  template: string;
  tags: string[];
} {
  const messageLower = userMessage.toLowerCase();

  // Emergency/crisis detection
  if (
    messageLower.includes("hurt myself") ||
    messageLower.includes("end it") ||
    messageLower.includes("can't go on")
  ) {
    return {
      template: "emergency_soothe",
      tags: ["crisis", "emergency"],
    };
  }

  // Grief processing
  if (
    messageLower.includes("miss") ||
    messageLower.includes("sad") ||
    messageLower.includes("grief") ||
    messageLower.includes("loss")
  ) {
    return {
      template: "grief_processing",
      tags: ["grief", "emotional"],
    };
  }

  // Boundary setting
  if (
    messageLower.includes("boundary") ||
    messageLower.includes("say no") ||
    messageLower.includes("stand up")
  ) {
    return {
      template: "boundary_setting",
      tags: ["boundaries", "empowerment"],
    };
  }

  // Co-parenting conflict
  if (
    messageLower.includes("co-parent") ||
    messageLower.includes("ex") ||
    messageLower.includes("kids") ||
    messageLower.includes("custody")
  ) {
    return {
      template: "coparenting_support",
      tags: ["co-parenting", "conflict"],
    };
  }

  // Contact relapse
  if (
    messageLower.includes("contacted") ||
    messageLower.includes("reached out") ||
    messageLower.includes("texted")
  ) {
    return {
      template: "contact_relapse",
      tags: ["contact", "relapse"],
    };
  }

  // Default supportive conversation
  return {
    template: "supportive_conversation",
    tags: ["general", "support"],
  };
}

// Generate session summary
export async function generateSessionSummary(
  messages: ChatMessage[],
): Promise<string> {
  try {
    const response = await fetch(`${BACKEND_API_URL}/chat/summarize`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      throw new Error("Failed to generate summary");
    }

    const data = await response.json();
    return data.summary;
  } catch (error) {
    console.error("Summary generation error:", error);
    // Fallback to simple summary
    return `Conversation with ${messages.length} messages`;
  }
}
