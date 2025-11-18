import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { storage } from "./storage";

const BACKEND_API_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL || "http://localhost:3000";

/**
 * Privacy & Data Management Service
 * Handles data export, deletion, and privacy controls
 */

export interface UserDataExport {
  exportDate: string;
  userId: string;
  data: {
    profile: any;
    tasks: any[];
    journal: any[];
    chatHistory: any[];
    scripts: any[];
    progress: any;
    noContactStreak: any;
    conversationSessions: any[];
    userMemory: any;
    programs: any[];
    programProgress: any[];
    coParentingEvents: any[];
    coParentingInteractions: any[];
    financialEntries: any[];
    weeklyInsights: any[];
  };
}

/**
 * Export all user data to JSON file
 */
export async function exportUserData(): Promise<string> {
  try {
    // Gather all data from storage
    const [
      tasks,
      journal,
      chatHistory,
      scripts,
      progress,
      noContactStreak,
      conversationSessions,
      userMemory,
      programs,
      programProgress,
      coParentingEvents,
      coParentingInteractions,
      financialEntries,
      weeklyInsights,
      subscription,
      focusAreas,
    ] = await Promise.all([
      storage.getTasks(),
      storage.getJournalEntries(),
      storage.getChatHistory(),
      storage.getScripts(),
      storage.getUserProgress(),
      storage.getNoContactStreak(),
      storage.getConversationSessions(),
      storage.getUserMemory(),
      storage.getPrograms(),
      storage.getProgramProgress(),
      storage.getCoParentingEvents(),
      storage.getCoParentingInteractions(),
      storage.getFinancialEntries(),
      storage.getWeeklyInsights(),
      storage.getSubscription(),
      storage.getFocusAreas(),
    ]);

    const exportData: UserDataExport = {
      exportDate: new Date().toISOString(),
      userId: subscription.userId,
      data: {
        profile: {
          focusAreas,
          subscription,
        },
        tasks,
        journal,
        chatHistory,
        scripts,
        progress,
        noContactStreak,
        conversationSessions,
        userMemory,
        programs,
        programProgress,
        coParentingEvents,
        coParentingInteractions,
        financialEntries,
        weeklyInsights,
      },
    };

    // Create JSON file
    const jsonString = JSON.stringify(exportData, null, 2);
    const fileName = `anchor_data_export_${Date.now()}.json`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.writeAsStringAsync(fileUri, jsonString);

    return fileUri;
  } catch (error) {
    console.error("Failed to export user data:", error);
    throw new Error("Failed to export data");
  }
}

/**
 * Share exported data file
 */
export async function shareUserData(): Promise<void> {
  try {
    const fileUri = await exportUserData();

    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      throw new Error("Sharing is not available on this device");
    }

    await Sharing.shareAsync(fileUri, {
      mimeType: "application/json",
      dialogTitle: "Export Your Anchor Data",
    });
  } catch (error) {
    console.error("Failed to share user data:", error);
    throw error;
  }
}

/**
 * Delete all local user data
 */
export async function deleteAllLocalData(): Promise<void> {
  try {
    // Clear all storage keys
    await Promise.all([
      storage.saveTasks([]),
      storage.saveJournalEntries([]),
      storage.saveChatHistory([]),
      storage.saveUserProgress({
        currentDay: 1,
        startDate: new Date().toISOString(),
        checkInStreak: 0,
        completedTasks: [],
        totalJournalEntries: 0,
        noContactStreak: {
          currentStreak: 0,
          longestStreak: 0,
          streakStartDate: new Date().toISOString(),
        },
        completedPrograms: [],
      }),
      storage.saveConversationSessions([]),
      storage.saveUserMemory({
        userId: "local_user",
        facts: [],
        lastUpdated: new Date().toISOString(),
      }),
      storage.saveProgramProgress([]),
      storage.saveCoParentingEvents([]),
      storage.saveCoParentingInteractions([]),
      storage.saveFinancialEntries([]),
      storage.saveWeeklyInsights([]),
      storage.saveFocusAreas([]),
    ]);

    console.log("All local data deleted successfully");
  } catch (error) {
    console.error("Failed to delete local data:", error);
    throw new Error("Failed to delete data");
  }
}

/**
 * Request account deletion from backend
 */
export async function requestAccountDeletion(
  userId: string,
  reason?: string,
): Promise<void> {
  try {
    const response = await fetch(`${BACKEND_API_URL}/user/delete-account`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        reason,
        requestedAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to request account deletion");
    }

    // After successful backend deletion request, clear local data
    await deleteAllLocalData();
  } catch (error) {
    console.error("Failed to request account deletion:", error);
    throw error;
  }
}

/**
 * Data retention policy check
 * Returns data that should be deleted based on retention rules
 */
export async function checkDataRetention(): Promise<{
  chatMessagesToDelete: number;
  journalEntriesToDelete: number;
  conversationSessionsToDelete: number;
}> {
  const RETENTION_DAYS = 365; // 1 year
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - RETENTION_DAYS);

  const [chatHistory, journal, sessions] = await Promise.all([
    storage.getChatHistory(),
    storage.getJournalEntries(),
    storage.getConversationSessions(),
  ]);

  const chatMessagesToDelete = chatHistory.filter(
    (msg) => new Date(msg.timestamp) < cutoffDate,
  ).length;

  const journalEntriesToDelete = journal.filter(
    (entry) => new Date(entry.date) < cutoffDate,
  ).length;

  const conversationSessionsToDelete = sessions.filter(
    (session) => new Date(session.startTime) < cutoffDate,
  ).length;

  return {
    chatMessagesToDelete,
    journalEntriesToDelete,
    conversationSessionsToDelete,
  };
}

/**
 * Apply data retention policy
 * Deletes data older than retention period
 */
export async function applyDataRetention(): Promise<void> {
  const RETENTION_DAYS = 365;
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - RETENTION_DAYS);

  const [chatHistory, journal, sessions] = await Promise.all([
    storage.getChatHistory(),
    storage.getJournalEntries(),
    storage.getConversationSessions(),
  ]);

  // Filter out old data
  const recentChat = chatHistory.filter(
    (msg) => new Date(msg.timestamp) >= cutoffDate,
  );
  const recentJournal = journal.filter(
    (entry) => new Date(entry.date) >= cutoffDate,
  );
  const recentSessions = sessions.filter(
    (session) => new Date(session.startTime) >= cutoffDate,
  );

  // Save filtered data
  await Promise.all([
    storage.saveChatHistory(recentChat),
    storage.saveJournalEntries(recentJournal),
    storage.saveConversationSessions(recentSessions),
  ]);

  console.log("Data retention policy applied successfully");
}

/**
 * Anonymize sensitive data for analytics
 */
export function anonymizeData<T extends Record<string, any>>(
  data: T,
  sensitiveFields: string[],
): T {
  const anonymized = { ...data };

  sensitiveFields.forEach((field) => {
    if (field in anonymized) {
      anonymized[field] = "[REDACTED]";
    }
  });

  return anonymized;
}

/**
 * Check if user has consented to data collection
 */
export async function hasDataCollectionConsent(): Promise<boolean> {
  try {
    const response = await fetch(`${BACKEND_API_URL}/user/consent-status`);
    if (!response.ok) return false;

    const data = await response.json();
    return data.hasConsent || false;
  } catch (error) {
    console.error("Failed to check consent status:", error);
    return false;
  }
}

/**
 * Update data collection consent
 */
export async function updateDataCollectionConsent(
  userId: string,
  consent: boolean,
): Promise<void> {
  try {
    const response = await fetch(`${BACKEND_API_URL}/user/update-consent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        consent,
        updatedAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to update consent");
    }
  } catch (error) {
    console.error("Failed to update consent:", error);
    throw error;
  }
}
