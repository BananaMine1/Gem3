import React, { useState, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { HeaderTitle } from "@/components/HeaderTitle";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors, Typography } from "@/constants/theme";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { ProgressRing } from "@/components/ProgressRing";
import { PrimaryButton } from "@/components/PrimaryButton";
import { storage } from "@/utils/storage";
import { UserProgress } from "@/types";

export default function HomeScreen({ navigation }: any) {
  const [progress, setProgress] = useState<UserProgress>({
    currentDay: 1,
    startDate: new Date().toISOString(),
    checkInStreak: 0,
    completedTasks: [],
    totalJournalEntries: 0,
  });

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    const userProgress = await storage.getUserProgress();
    setProgress(userProgress);
  };

  const handleDailyCheckIn = async () => {
    const updatedProgress = {
      ...progress,
      lastCheckIn: new Date().toISOString(),
      checkInStreak: progress.checkInStreak + 1,
    };
    await storage.saveUserProgress(updatedProgress);
    setProgress(updatedProgress);
  };

  const dayProgress = (progress.currentDay / 90) * 100;

  return (
    <ScreenScrollView>
      <View style={styles.header}>
        <HeaderTitle title="Anchor" />
      </View>

      <View style={styles.content}>
        <ThemedText style={styles.greeting}>Welcome back</ThemedText>
        <ThemedText style={styles.subtitle}>
          You're on day {progress.currentDay} of your 90-day journey
        </ThemedText>

        <GlassCard style={styles.progressCard}>
          <View style={styles.progressContent}>
            <ProgressRing progress={dayProgress} size={140} strokeWidth={14} />
            <View style={styles.progressText}>
              <ThemedText style={styles.dayCount}>Day {progress.currentDay}</ThemedText>
              <ThemedText style={styles.dayLabel}>of 90 Days</ThemedText>
              <ThemedText style={styles.streakText}>
                {progress.checkInStreak} day streak
              </ThemedText>
            </View>
          </View>
        </GlassCard>

        <GlassCard style={styles.checkInCard}>
          <ThemedText style={styles.cardTitle}>Daily Check-In</ThemedText>
          <ThemedText style={styles.cardDescription}>
            Take a moment to connect with yourself and set intentions for today
          </ThemedText>
          <PrimaryButton
            title="Start Check-In"
            onPress={handleDailyCheckIn}
            style={styles.button}
          />
        </GlassCard>

        <View style={styles.statsRow}>
          <GlassCard style={styles.statCard}>
            <ThemedText style={styles.statNumber}>{progress.completedTasks.length}</ThemedText>
            <ThemedText style={styles.statLabel}>Tasks Done</ThemedText>
          </GlassCard>

          <GlassCard style={styles.statCard}>
            <ThemedText style={styles.statNumber}>{progress.totalJournalEntries}</ThemedText>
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
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: Spacing.lg,
  },
  content: {
    gap: Spacing.lg,
  },
  greeting: {
    ...Typography.h1,
    color: Colors.light.text,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.textSecondary,
    marginBottom: Spacing.md,
  },
  progressCard: {
    marginTop: Spacing.md,
  },
  progressContent: {
    alignItems: "center",
    gap: Spacing.lg,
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
