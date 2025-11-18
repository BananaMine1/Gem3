import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { ProgressRing } from "@/components/ProgressRing";
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Shadows,
} from "@/constants/theme";
import { storage } from "@/utils/storage";
import { Program, UserProgramProgress, Entitlement } from "@/types";

export default function ProgramsScreen({ navigation }: any) {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [progress, setProgress] = useState<UserProgramProgress[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [programsData, progressData, entitlementsData] = await Promise.all([
      storage.getPrograms(),
      storage.getProgramProgress(),
      storage.getEntitlements(),
    ]);

    setPrograms(programsData);
    setProgress(progressData);
    setEntitlements(entitlementsData);
    setLoading(false);
  };

  const getProgramProgress = (
    programId: string,
  ): UserProgramProgress | null => {
    return progress.find((p) => p.programId === programId) || null;
  };

  const calculateProgress = (
    program: Program,
    userProgress: UserProgramProgress | null,
  ): number => {
    if (!userProgress) return 0;
    const totalSteps = program.days.reduce(
      (acc, day) => acc + day.steps.length,
      0,
    );
    const completedSteps = userProgress.completedSteps.length;
    return totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;
  };

  const handleProgramPress = (program: Program) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    // Check if premium program and user has access
    if (program.isPremium && !entitlements?.allPrograms) {
      // Navigate to paywall
      navigation.navigate("Paywall");
      return;
    }

    // Navigate to program detail
    navigation.navigate("ProgramDetail", { programId: program.id });
  };

  const renderProgramCard = (program: Program) => {
    const userProgress = getProgramProgress(program.id);
    const progressPercent = calculateProgress(program, userProgress);
    const isLocked = program.isPremium && !entitlements?.allPrograms;

    return (
      <Pressable
        key={program.id}
        onPress={() => handleProgramPress(program)}
        style={styles.programCard}
      >
        <GlassCard style={styles.programCardInner}>
          {/* Header */}
          <View style={styles.programHeader}>
            <View style={styles.programTitleContainer}>
              <ThemedText style={styles.programTitle}>
                {program.title}
              </ThemedText>
              <View style={styles.programMeta}>
                <View style={styles.metaItem}>
                  <Feather
                    name="calendar"
                    size={14}
                    color={Colors.light.textSecondary}
                  />
                  <ThemedText style={styles.metaText}>
                    {program.duration} days
                  </ThemedText>
                </View>
                <View style={styles.metaItem}>
                  <Feather
                    name="trending-up"
                    size={14}
                    color={Colors.light.textSecondary}
                  />
                  <ThemedText style={styles.metaText}>
                    {program.difficulty}
                  </ThemedText>
                </View>
              </View>
            </View>

            {isLocked ? (
              <View style={styles.lockBadge}>
                <Feather name="lock" size={16} color={Colors.light.peach500} />
              </View>
            ) : userProgress ? (
              <ProgressRing
                size={50}
                progress={progressPercent}
                strokeWidth={4}
              />
            ) : (
              <View style={styles.startBadge}>
                <Feather name="play" size={20} color={Colors.light.peach500} />
              </View>
            )}
          </View>

          {/* Description */}
          <ThemedText style={styles.programDescription}>
            {program.description}
          </ThemedText>

          {/* Status */}
          {userProgress && !userProgress.completed && (
            <View style={styles.statusContainer}>
              <ThemedText style={styles.statusText}>
                Day {userProgress.currentDay} of {program.duration}
              </ThemedText>
            </View>
          )}

          {userProgress?.completed && (
            <View style={[styles.statusContainer, styles.completedContainer]}>
              <Feather
                name="check-circle"
                size={16}
                color={Colors.light.sage}
              />
              <ThemedText style={[styles.statusText, styles.completedText]}>
                Completed
              </ThemedText>
            </View>
          )}

          {isLocked && (
            <View style={styles.premiumBadge}>
              <Feather name="star" size={14} color={Colors.light.peach500} />
              <ThemedText style={styles.premiumText}>Premium</ThemedText>
            </View>
          )}
        </GlassCard>
      </Pressable>
    );
  };

  const activePrograms = programs.filter((p) => {
    const prog = getProgramProgress(p.id);
    return prog && !prog.completed;
  });

  const availablePrograms = programs.filter((p) => {
    const prog = getProgramProgress(p.id);
    return !prog;
  });

  const completedPrograms = programs.filter((p) => {
    const prog = getProgramProgress(p.id);
    return prog?.completed;
  });

  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>Healing Programs</ThemedText>
          <ThemedText style={styles.subtitle}>
            Structured journeys to guide your healing
          </ThemedText>
        </View>

        {/* Active Programs */}
        {activePrograms.length > 0 && (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>
              Continue Your Journey
            </ThemedText>
            {activePrograms.map(renderProgramCard)}
          </View>
        )}

        {/* Available Programs */}
        {availablePrograms.length > 0 && (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>
              {activePrograms.length > 0
                ? "Start a New Program"
                : "Get Started"}
            </ThemedText>
            {availablePrograms.map(renderProgramCard)}
          </View>
        )}

        {/* Completed Programs */}
        {completedPrograms.length > 0 && (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Completed</ThemedText>
            {completedPrograms.map(renderProgramCard)}
          </View>
        )}

        {programs.length === 0 && !loading && (
          <GlassCard style={styles.emptyState}>
            <Feather
              name="book-open"
              size={48}
              color={Colors.light.textTertiary}
            />
            <ThemedText style={styles.emptyText}>
              No programs available yet
            </ThemedText>
          </GlassCard>
        )}
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.h1,
    color: Colors.light.text,
    textAlign: "center",
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
    textAlign: "center",
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.light.text,
  },
  programCard: {
    marginBottom: Spacing.sm,
  },
  programCardInner: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  programHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  programTitleContainer: {
    flex: 1,
    gap: Spacing.xs,
  },
  programTitle: {
    ...Typography.h3,
    color: Colors.light.text,
  },
  programMeta: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  metaText: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
  },
  lockBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.light.peach50,
    alignItems: "center",
    justifyContent: "center",
  },
  startBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.light.peach50,
    alignItems: "center",
    justifyContent: "center",
  },
  programDescription: {
    ...Typography.body,
    color: Colors.light.textSecondary,
    lineHeight: 22,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.glassBorder,
  },
  statusText: {
    ...Typography.bodySmall,
    color: Colors.light.text,
    fontWeight: "600",
  },
  completedContainer: {
    borderTopColor: Colors.light.sage,
  },
  completedText: {
    color: Colors.light.sage,
  },
  premiumBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.light.peach50,
    borderRadius: BorderRadius.pill,
  },
  premiumText: {
    ...Typography.caption,
    color: Colors.light.peach500,
    fontWeight: "600",
  },
  emptyState: {
    padding: Spacing.xl,
    alignItems: "center",
    gap: Spacing.md,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.light.textTertiary,
    textAlign: "center",
  },
});
