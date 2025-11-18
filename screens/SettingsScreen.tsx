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
import { SoulIDCard } from "@/components/SoulIDCard";
import { storage } from "@/utils/storage";
import {
  scheduleDailyCheckInReminder,
  scheduleEveningJournalReminder,
  cancelAllNotifications,
} from "@/utils/notifications";
import {
  shareUserData,
  deleteAllLocalData,
} from "@/utils/privacy";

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

    if (notificationsEnabled && value) {
      await scheduleDailyCheckInReminder();
    }
  };

  const handleToggleEveningJournal = async (value: boolean) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setEveningJournalEnabled(value);

    if (notificationsEnabled && value) {
      await scheduleEveningJournalReminder();
    }
  };

  const handleExportData = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    Alert.alert(
      "Export Data",
      "Export your journey as a JSON file.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Export",
          onPress: async () => {
            try {
              await shareUserData();
            } catch (error) {
              Alert.alert("Error", "Failed to export data.");
            }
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
      "This cannot be undone. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAllLocalData();
              Alert.alert("Data Deleted", "Your data has been removed.");
              // Reset state or navigate to onboarding could go here
            } catch (error) {
              Alert.alert("Error", "Failed to delete data.");
            }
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
        </View>

        {/* Soul ID */}
        <SoulIDCard
          name="Traveler"
          joinedDate={progress ? new Date(progress.startDate).toLocaleDateString() : "..."}
          daysOfGrowth={progress?.currentDay || 1}
        />

        {/* Notifications */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Rituals & Reminders</ThemedText>
          <GlassCard style={styles.settingsGroup}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <ThemedText style={styles.settingLabel}>Allow Notifications</ThemedText>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{ false: Colors.light.glassBorder, true: Colors.light.peach500 }}
                thumbColor="#FFF"
              />
            </View>

            {notificationsEnabled && (
              <>
                <View style={styles.divider} />
                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <ThemedText style={styles.settingLabel}>Morning Check-In</ThemedText>
                    <ThemedText style={styles.settingSub}>9:00 AM</ThemedText>
                  </View>
                  <Switch
                    value={dailyCheckInEnabled}
                    onValueChange={handleToggleDailyCheckIn}
                    trackColor={{ false: Colors.light.glassBorder, true: Colors.light.peach500 }}
                    thumbColor="#FFF"
                  />
                </View>
                <View style={styles.divider} />
                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <ThemedText style={styles.settingLabel}>Evening Reflection</ThemedText>
                    <ThemedText style={styles.settingSub}>8:00 PM</ThemedText>
                  </View>
                  <Switch
                    value={eveningJournalEnabled}
                    onValueChange={handleToggleEveningJournal}
                    trackColor={{ false: Colors.light.glassBorder, true: Colors.light.peach500 }}
                    thumbColor="#FFF"
                  />
                </View>
              </>
            )}
          </GlassCard>
        </View>

        {/* Data */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Data & Privacy</ThemedText>
          <GlassCard style={styles.settingsGroup}>
            <Pressable style={styles.settingRow} onPress={handleExportData}>
              <ThemedText style={styles.settingLabel}>Export Data</ThemedText>
              <Feather name="download" size={20} color={Colors.light.textSecondary} />
            </Pressable>
            <View style={styles.divider} />
            <Pressable style={styles.settingRow} onPress={handleDeleteAllData}>
              <ThemedText style={[styles.settingLabel, styles.dangerText]}>Delete All Data</ThemedText>
              <Feather name="trash-2" size={20} color={Colors.light.coral} />
            </Pressable>
          </GlassCard>
        </View>

        {/* About */}
        <View style={styles.section}>
          <ThemedText style={styles.versionText}>Anchor v1.0.0 • Made with Love</ThemedText>
        </View>

      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.xl,
    paddingBottom: 100,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.h2,
    color: Colors.light.text,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    marginLeft: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  settingsGroup: {
    padding: 0,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.md,
  },
  settingInfo: {
    gap: 2,
  },
  settingLabel: {
    ...Typography.body,
    color: Colors.light.text,
  },
  settingSub: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.glassBorder,
    marginLeft: Spacing.md,
  },
  dangerText: {
    color: Colors.light.coral,
  },
  versionText: {
    ...Typography.caption,
    color: Colors.light.textTertiary,
    textAlign: "center",
  },
});
