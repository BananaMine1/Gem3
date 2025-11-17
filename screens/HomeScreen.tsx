import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { HeaderTitle } from "@/components/HeaderTitle";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors, Typography } from "@/constants/theme";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { ProgressRing } from "@/components/ProgressRing";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ContactLogModal } from "@/components/ContactLogModal";
import { FadeOutTop } from "@/components/FadeOutTop";
import { storage } from "@/utils/storage";
import { calculateCurrentDay, isSameDay } from "@/utils/dateHelpers";
import { UserProgress } from "@/types";

export default function HomeScreen({ navigation }: any) {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [showContactModal, setShowContactModal] = useState(false);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    const userProgress = await storage.getUserProgress();
    const currentDay = calculateCurrentDay(userProgress.startDate);

    const streakDays = userProgress.noContactStreak.lastContactDate
      ? calculateCurrentDay(userProgress.noContactStreak.lastContactDate) - 1
      : calculateCurrentDay(userProgress.noContactStreak.streakStartDate) - 1;

    const updatedStreak = {
      ...userProgress.noContactStreak,
      currentStreak: Math.max(0, streakDays),
    };

    if (
      updatedStreak.currentStreak !== userProgress.noContactStreak.currentStreak
    ) {
      await storage.saveNoContactStreak(updatedStreak);
    }

    setProgress({
      ...userProgress,
      currentDay,
      noContactStreak: updatedStreak,
    });
  };

  const handleDailyCheckIn = async () => {
    if (!progress) return;

    const alreadyCheckedIn =
      progress.lastCheckIn &&
      isSameDay(progress.lastCheckIn, new Date().toISOString());

    if (alreadyCheckedIn) return;

    const updatedProgress = {
      ...progress,
      lastCheckIn: new Date().toISOString(),
      checkInStreak: progress.checkInStreak + 1,
    };
    await storage.saveUserProgress(updatedProgress);
    setProgress(updatedProgress);
  };

  const handleLogContact = async () => {
    if (!progress) return;
    const currentStreak = progress.noContactStreak.currentStreak;
    const longestStreak = Math.max(
      currentStreak,
      progress.noContactStreak.longestStreak,
    );

    const updatedStreak = {
      currentStreak: 0,
      longestStreak,
      lastContactDate: new Date().toISOString(),
      streakStartDate: new Date().toISOString(),
    };

    await storage.saveNoContactStreak(updatedStreak);
    setProgress({
      ...progress,
      noContactStreak: updatedStreak,
    });
    setShowContactModal(false);
  };

  if (!progress) {
    return null;
  }

  const noContactDays = progress.noContactStreak.currentStreak;
  const alreadyCheckedIn =
    progress.lastCheckIn &&
    isSameDay(progress.lastCheckIn, new Date().toISOString());

  const handleSettingsPress = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Settings");
  };

  return (
    <>
      <ScreenScrollView>
        <View style={styles.header}>
          <HeaderTitle title="Anchor" />
          <Pressable
            style={styles.settingsButton}
            onPress={handleSettingsPress}
          >
            <Feather name="settings" size={24} color={Colors.light.peach500} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <ThemedText style={styles.greeting}>Welcome back</ThemedText>
          <ThemedText style={styles.subtitle}>
            Day {progress.currentDay} of your healing journey
          </ThemedText>

          <GlassCard style={styles.progressCard}>
            <View style={styles.progressContent}>
              <ThemedText style={styles.cardTitle}>
                No-Contact Streak
              </ThemedText>
              <ProgressRing
                progress={noContactDays}
                size={140}
                strokeWidth={14}
                mode="days"
              />
              <View style={styles.progressText}>
                <ThemedText style={styles.dayLabel}>
                  Maintaining healthy boundaries
                </ThemedText>
                {progress.noContactStreak.longestStreak > 0 && (
                  <ThemedText style={styles.streakText}>
                    Longest: {progress.noContactStreak.longestStreak} days
                  </ThemedText>
                )}
              </View>
              <PrimaryButton
                title="Log Contact"
                onPress={() => setShowContactModal(true)}
                style={styles.logContactButton}
              />
            </View>
          </GlassCard>

          <GlassCard style={styles.checkInCard}>
            <ThemedText style={styles.cardTitle}>Daily Check-In</ThemedText>
            <ThemedText style={styles.cardDescription}>
              Take a moment to connect with yourself and set intentions for
              today
            </ThemedText>
            <PrimaryButton
              title={alreadyCheckedIn ? "Checked in today" : "Start Check-In"}
              onPress={handleDailyCheckIn}
              style={styles.button}
              disabled={alreadyCheckedIn}
            />
            {progress.checkInStreak > 0 && (
              <ThemedText style={styles.streakInfo}>
                Current streak: {progress.checkInStreak} days
              </ThemedText>
            )}
          </GlassCard>

          <View style={styles.statsRow}>
            <GlassCard style={styles.statCard}>
              <ThemedText style={styles.statNumber}>
                {progress.completedTasks.length}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Tasks Done</ThemedText>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <ThemedText style={styles.statNumber}>
                {progress.totalJournalEntries}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Journal Entries</ThemedText>
            </GlassCard>
          </View>

          <GlassCard style={styles.quickActionsCard}>
            <ThemedText style={styles.cardTitle}>Quick Actions</ThemedText>
            <View style={styles.quickActions}>
              <PrimaryButton
                title="View My Tasks"
                onPress={() => navigation.navigate("Tasks")}
                style={styles.actionButton}
              />
              <PrimaryButton
                title="Talk to AI Coach"
                onPress={() => navigation.navigate("Chat")}
                style={styles.actionButton}
              />
            </View>
          </GlassCard>
        </View>
      </ScreenScrollView>

      <FadeOutTop />

      <ContactLogModal
        visible={showContactModal}
        onClose={() => setShowContactModal(false)}
        onConfirm={handleLogContact}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: Spacing.lg,
    alignItems: "center",
    marginTop: -Spacing.sm,
    position: "relative",
  },
  settingsButton: {
    position: "absolute",
    right: 0,
    top: 0,
    padding: Spacing.sm,
  },
  content: {
    gap: Spacing.lg,
  },
  greeting: {
    ...Typography.display,
    color: Colors.light.text,
    textAlign: "center",
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.textSecondary,
    marginBottom: Spacing.md,
    textAlign: "center",
  },
  progressCard: {
    marginTop: Spacing.md,
  },
  progressContent: {
    alignItems: "center",
    gap: Spacing.md,
  },
  logContactButton: {
    marginTop: Spacing.sm,
    width: "100%",
  },
  progressText: {
    alignItems: "center",
  },
  dayCount: {
    ...Typography.h2,
    color: Colors.light.peach500,
  },
  dayLabel: {
    ...Typography.body,
    color: Colors.light.textSecondary,
  },
  streakText: {
    ...Typography.bodySmall,
    color: Colors.light.sage,
    marginTop: Spacing.sm,
  },
  checkInCard: {
    marginTop: Spacing.md,
  },
  cardTitle: {
    ...Typography.h3,
    color: Colors.light.text,
    marginBottom: Spacing.sm,
  },
  cardDescription: {
    ...Typography.body,
    color: Colors.light.textSecondary,
    marginBottom: Spacing.lg,
  },
  button: {
    marginTop: Spacing.sm,
  },
  streakInfo: {
    ...Typography.bodySmall,
    color: Colors.light.sage,
    marginTop: Spacing.sm,
    textAlign: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    ...Typography.h1,
    color: Colors.light.peach500,
  },
  statLabel: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  quickActionsCard: {
    marginTop: Spacing.md,
  },
  quickActions: {
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  actionButton: {
    marginTop: 0,
  },
});
