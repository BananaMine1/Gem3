import React, { useState, useEffect } from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import { format, subDays, isSameDay } from "date-fns";
import Svg, { Path, Circle, Line, Text as SvgText } from "react-native-svg";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors, Typography, MoodColors } from "@/constants/theme";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { storage } from "@/utils/storage";
import { JournalEntry, UserProgress } from "@/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CHART_WIDTH = SCREEN_WIDTH - Spacing.lg * 4;
const CHART_HEIGHT = 180;

const MOOD_VALUES = {
  great: 5,
  good: 4,
  okay: 3,
  difficult: 2,
  struggling: 1,
};

const MILESTONES = [
  {
    days: 7,
    label: "7 Days",
    icon: "award" as const,
    color: Colors.light.sage,
  },
  {
    days: 30,
    label: "30 Days",
    icon: "star" as const,
    color: Colors.light.peach400,
  },
  {
    days: 90,
    label: "90 Days",
    icon: "zap" as const,
    color: Colors.light.peach500,
  },
];

export default function InsightsScreen() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [moodTrend, setMoodTrend] = useState<
    Array<{ date: Date; mood: number }>
  >([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const loadedEntries = await storage.getJournalEntries();
    const userProgress = await storage.getUserProgress();
    setEntries(loadedEntries);
    setProgress(userProgress);

    // Calculate 7-day mood trend
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      const entry = loadedEntries.find((e) =>
        isSameDay(new Date(e.date), date),
      );
      return {
        date,
        mood: entry ? MOOD_VALUES[entry.mood] : 0,
      };
    });
    setMoodTrend(last7Days);
  };

  const renderMoodChart = () => {
    if (moodTrend.every((d) => d.mood === 0)) {
      return (
        <View style={styles.emptyChart}>
          <ThemedText style={styles.emptyChartText}>
            Start journaling to see your mood trends
          </ThemedText>
        </View>
      );
    }

    const points = moodTrend
      .map((data, index) => {
        if (data.mood === 0) return null;
        const x = (index / 6) * CHART_WIDTH;
        const y = CHART_HEIGHT - (data.mood / 5) * CHART_HEIGHT;
        return `${x},${y}`;
      })
      .filter(Boolean)
      .join(" L ");

    const pathData = points ? `M ${points}` : "";

    return (
      <Svg width={CHART_WIDTH} height={CHART_HEIGHT} style={styles.chart}>
        {/* Grid lines */}
        {[1, 2, 3, 4, 5].map((level) => (
          <Line
            key={level}
            x1={0}
            y1={CHART_HEIGHT - (level / 5) * CHART_HEIGHT}
            x2={CHART_WIDTH}
            y2={CHART_HEIGHT - (level / 5) * CHART_HEIGHT}
            stroke={Colors.light.glassBorder}
            strokeWidth={1}
            strokeDasharray="4,4"
          />
        ))}

        {/* Mood line */}
        {pathData && (
          <Path
            d={pathData}
            stroke={Colors.light.peach500}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points */}
        {moodTrend.map((data, index) => {
          if (data.mood === 0) return null;
          const x = (index / 6) * CHART_WIDTH;
          const y = CHART_HEIGHT - (data.mood / 5) * CHART_HEIGHT;
          return (
            <Circle
              key={index}
              cx={x}
              cy={y}
              r={5}
              fill={Colors.light.peach500}
              stroke={Colors.light.backgroundRoot}
              strokeWidth={2}
            />
          );
        })}

        {/* Day labels */}
        {moodTrend.map((data, index) => {
          const x = (index / 6) * CHART_WIDTH;
          return (
            <SvgText
              key={index}
              x={x}
              y={CHART_HEIGHT + 20}
              fill={Colors.light.textSecondary}
              fontSize={10}
              textAnchor="middle"
            >
              {format(data.date, "EEE")[0]}
            </SvgText>
          );
        })}
      </Svg>
    );
  };

  if (!progress) {
    return null;
  }

  const checkInStreak = progress.checkInStreak;
  const longestCheckInStreak = Math.max(checkInStreak, 0);
  const totalCheckIns = progress.checkInStreak;
  const noContactStreak = progress.noContactStreak.currentStreak;
  const longestNoContactStreak = progress.noContactStreak.longestStreak;

  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>Insights</ThemedText>
          <ThemedText style={styles.subtitle}>
            Track your progress and celebrate milestones
          </ThemedText>
        </View>

        {/* Mood Trend Chart */}
        <GlassCard>
          <ThemedText style={styles.cardTitle}>7-Day Mood Trend</ThemedText>
          <ThemedText style={styles.cardDescription}>
            Your emotional journey over the past week
          </ThemedText>
          <View style={styles.chartContainer}>{renderMoodChart()}</View>
        </GlassCard>

        {/* Streak Stats */}
        <GlassCard>
          <ThemedText style={styles.cardTitle}>Your Streaks</ThemedText>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <ThemedText style={styles.statNumber}>{checkInStreak}</ThemedText>
              <ThemedText style={styles.statLabel}>
                Current Check-In Streak
              </ThemedText>
            </View>
            <View style={styles.statItem}>
              <ThemedText style={styles.statNumber}>
                {noContactStreak}
              </ThemedText>
              <ThemedText style={styles.statLabel}>No-Contact Days</ThemedText>
            </View>
            <View style={styles.statItem}>
              <ThemedText style={styles.statNumber}>
                {longestNoContactStreak}
              </ThemedText>
              <ThemedText style={styles.statLabel}>
                Longest No-Contact
              </ThemedText>
            </View>
            <View style={styles.statItem}>
              <ThemedText style={styles.statNumber}>
                {entries.length}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Journal Entries</ThemedText>
            </View>
          </View>
        </GlassCard>

        {/* Milestones */}
        <GlassCard>
          <ThemedText style={styles.cardTitle}>Milestones</ThemedText>
          <ThemedText style={styles.cardDescription}>
            Celebrate your healing journey
          </ThemedText>
          <View style={styles.milestones}>
            {MILESTONES.map((milestone) => {
              const unlocked = noContactStreak >= milestone.days;
              return (
                <View
                  key={milestone.days}
                  style={[
                    styles.milestone,
                    unlocked && styles.milestoneUnlocked,
                  ]}
                >
                  <View style={styles.milestoneIconContainer}>
                    <Feather
                      name={milestone.icon}
                      size={28}
                      color={
                        unlocked ? milestone.color : Colors.light.textTertiary
                      }
                    />
                  </View>
                  <ThemedText
                    style={[
                      styles.milestoneLabel,
                      unlocked && styles.milestoneLabelUnlocked,
                    ]}
                  >
                    {milestone.label}
                  </ThemedText>
                  {unlocked && (
                    <ThemedText style={styles.milestoneUnlockedText}>
                      Unlocked!
                    </ThemedText>
                  )}
                </View>
              );
            })}
          </View>
        </GlassCard>

        {/* Summary Stats */}
        <GlassCard>
          <ThemedText style={styles.cardTitle}>Journey Summary</ThemedText>
          <View style={styles.summaryStats}>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>
                Days on journey
              </ThemedText>
              <ThemedText style={styles.summaryValue}>
                {progress.currentDay}
              </ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>
                Tasks completed
              </ThemedText>
              <ThemedText style={styles.summaryValue}>
                {progress.completedTasks.length}
              </ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>
                Journal entries
              </ThemedText>
              <ThemedText style={styles.summaryValue}>
                {entries.length}
              </ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>
                Check-in streak
              </ThemedText>
              <ThemedText style={styles.summaryValue}>
                {checkInStreak} days
              </ThemedText>
            </View>
          </View>
        </GlassCard>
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
    textAlign: "center",
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
    textAlign: "center",
  },
  cardTitle: {
    ...Typography.h3,
    color: Colors.light.text,
    marginBottom: Spacing.xs,
  },
  cardDescription: {
    ...Typography.body,
    color: Colors.light.textSecondary,
    marginBottom: Spacing.lg,
  },
  chartContainer: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  chart: {
    marginTop: Spacing.md,
  },
  emptyChart: {
    height: CHART_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyChartText: {
    ...Typography.body,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  statItem: {
    flex: 1,
    minWidth: "45%",
    alignItems: "center",
    padding: Spacing.md,
    backgroundColor: Colors.light.glass,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
  },
  statNumber: {
    ...Typography.h1,
    color: Colors.light.peach500,
  },
  statLabel: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
    textAlign: "center",
  },
  milestones: {
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  milestone: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    backgroundColor: Colors.light.glass,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
    opacity: 0.5,
  },
  milestoneUnlocked: {
    opacity: 1,
    borderColor: Colors.light.peach500,
    backgroundColor: Colors.light.peach50,
  },
  milestoneIconContainer: {
    marginRight: Spacing.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.peach50,
    alignItems: "center",
    justifyContent: "center",
  },
  milestoneLabel: {
    ...Typography.h4,
    color: Colors.light.textSecondary,
    flex: 1,
  },
  milestoneLabelUnlocked: {
    color: Colors.light.text,
  },
  milestoneUnlockedText: {
    ...Typography.caption,
    color: Colors.light.peach500,
  },
  summaryStats: {
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.glassBorder,
  },
  summaryLabel: {
    ...Typography.body,
    color: Colors.light.textSecondary,
  },
  summaryValue: {
    ...Typography.h4,
    color: Colors.light.text,
  },
});
