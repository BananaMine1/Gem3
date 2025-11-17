import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Pressable,
  Platform,
  Alert,
  Switch,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors, Typography, BorderRadius } from "@/constants/theme";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { storage } from "@/utils/storage";
import {
  scheduleDailyCheckInReminder,
  scheduleEveningJournalReminder,
  cancelAllNotifications,
} from "@/utils/notifications";

interface SettingsScreenProps {
  navigation: any;
}

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [dailyCheckInEnabled, setDailyCheckInEnabled] = useState(true);
  const [eveningJournalEnabled, setEveningJournalEnabled] = useState(true);
  const [progress, setProgress] = useState<any>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const userProgress = await storage.getUserProgress();
    setProgress(userProgress);
    // Load notification preferences from storage if needed
  };

  const handleToggleNotifications = async (value: boolean) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setNotificationsEnabled(value);

    if (!value) {
      await cancelAllNotifications();
    } else {
      if (dailyCheckInEnabled) await scheduleDailyCheckInReminder();
      if (eveningJournalEnabled) await scheduleEveningJournalReminder();
    }
  };

  const handleToggleDailyCheckIn = async (value: boolean) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setDailyCheckInEnabled(value);

    if (notificationsEnabled) {
      if (value) {
        await scheduleDailyCheckInReminder();
      }
    }
  };

  const handleToggleEveningJournal = async (value: boolean) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setEveningJournalEnabled(value);

    if (notificationsEnabled) {
      if (value) {
        await scheduleEveningJournalReminder();
      }
    }
  };

  const handleExportData = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    Alert.alert(
      "Export Data",
      "This feature will export all your journal entries, tasks, and progress data as a JSON file.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Export",
          onPress: async () => {
            // TODO: Implement data export
            Alert.alert("Coming Soon", "Data export will be available soon!");
          },
        },
      ],
    );
  };

  const handleDeleteAllData = () => {
    if (Platform.OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    Alert.alert(
      "Delete All Data",
      "This will permanently delete all your journal entries, tasks, and progress. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            // TODO: Implement data deletion
            Alert.alert(
              "Confirm Deletion",
              "Are you absolutely sure? This cannot be undone.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Yes, Delete Everything",
                  style: "destructive",
                  onPress: async () => {
                    // Clear all data
                    await storage.saveTasks([]);
                    await storage.saveJournalEntries([]);
                    await storage.saveChatHistory([]);
                    await storage.saveUserProgress({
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
                    });

                    Alert.alert(
                      "Data Deleted",
                      "All your data has been removed.",
                    );
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  const handleResetProgress = () => {
    if (Platform.OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    Alert.alert(
      "Reset Progress",
      "This will reset your streaks and progress counters, but keep your journal entries and tasks.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await storage.saveUserProgress({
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
            });

            Alert.alert("Progress Reset", "Your progress has been reset.");
            loadSettings();
          },
        },
      ],
    );
  };

  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>Settings</ThemedText>
          <ThemedText style={styles.subtitle}>
            Manage your preferences and data
          </ThemedText>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Account</ThemedText>

          <GlassCard>
            <View style={styles.settingRow}>
              <ThemedText style={styles.settingLabel}>Journey Start</ThemedText>
              <ThemedText style={styles.settingValue}>
                {progress
                  ? new Date(progress.startDate).toLocaleDateString()
                  : "Loading..."}
              </ThemedText>
            </View>

            <View style={[styles.settingRow, styles.settingRowBorder]}>
              <ThemedText style={styles.settingLabel}>Current Day</ThemedText>
              <ThemedText style={styles.settingValue}>
                Day {progress?.currentDay || 1}
              </ThemedText>
            </View>

            <Pressable
              style={styles.settingButton}
              onPress={handleResetProgress}
            >
              <ThemedText style={styles.settingButtonText}>
                Reset Progress
              </ThemedText>
              <Feather name="refresh-cw" size={20} color={Colors.light.coral} />
            </Pressable>
          </GlassCard>
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Notifications</ThemedText>

          <GlassCard>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <ThemedText style={styles.settingLabel}>
                  Enable Notifications
                </ThemedText>
                <ThemedText style={styles.settingDescription}>
                  Receive reminders and milestone celebrations
                </ThemedText>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{
                  false: Colors.light.glassBorder,
                  true: Colors.light.peach500,
                }}
                thumbColor={Colors.light.backgroundRoot}
              />
            </View>

            <View style={[styles.settingRow, styles.settingRowBorder]}>
              <View style={styles.settingInfo}>
                <ThemedText style={styles.settingLabel}>
                  Daily Check-In (9 AM)
                </ThemedText>
                <ThemedText style={styles.settingDescription}>
                  Morning reminder to check in
                </ThemedText>
              </View>
              <Switch
                value={dailyCheckInEnabled}
                onValueChange={handleToggleDailyCheckIn}
                disabled={!notificationsEnabled}
                trackColor={{
                  false: Colors.light.glassBorder,
                  true: Colors.light.peach500,
                }}
                thumbColor={Colors.light.backgroundRoot}
              />
            </View>

            <View style={[styles.settingRow, styles.settingRowBorder]}>
              <View style={styles.settingInfo}>
                <ThemedText style={styles.settingLabel}>
                  Evening Journal (8 PM)
                </ThemedText>
                <ThemedText style={styles.settingDescription}>
                  Evening prompt to reflect
                </ThemedText>
              </View>
              <Switch
                value={eveningJournalEnabled}
                onValueChange={handleToggleEveningJournal}
                disabled={!notificationsEnabled}
                trackColor={{
                  false: Colors.light.glassBorder,
                  true: Colors.light.peach500,
                }}
                thumbColor={Colors.light.backgroundRoot}
              />
            </View>
          </GlassCard>
        </View>

        {/* Data & Privacy Section */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Data & Privacy</ThemedText>

          <GlassCard>
            <Pressable style={styles.settingButton} onPress={handleExportData}>
              <ThemedText style={styles.settingButtonText}>
                Export All Data
              </ThemedText>
              <Feather
                name="download"
                size={20}
                color={Colors.light.peach500}
              />
            </Pressable>

            <Pressable
              style={[styles.settingButton, styles.settingRowBorder]}
              onPress={handleDeleteAllData}
            >
              <ThemedText style={[styles.settingButtonText, styles.dangerText]}>
                Delete All Data
              </ThemedText>
              <Feather name="trash-2" size={20} color={Colors.light.coral} />
            </Pressable>
          </GlassCard>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>About</ThemedText>

          <GlassCard>
            <View style={styles.settingRow}>
              <ThemedText style={styles.settingLabel}>Version</ThemedText>
              <ThemedText style={styles.settingValue}>1.0.0</ThemedText>
            </View>

            <View style={[styles.settingRow, styles.settingRowBorder]}>
              <ThemedText style={styles.settingLabel}>
                Made with care for your healing journey
              </ThemedText>
            </View>
          </GlassCard>
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.h1,
    color: Colors.light.text,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.light.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  settingRowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.glassBorder,
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    ...Typography.body,
    color: Colors.light.text,
  },
  settingDescription: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  settingValue: {
    ...Typography.body,
    color: Colors.light.textSecondary,
  },
  settingButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  settingButtonText: {
    ...Typography.body,
    color: Colors.light.text,
  },
  dangerText: {
    color: Colors.light.coral,
  },
});
