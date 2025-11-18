import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { HeaderTitle } from "@/components/HeaderTitle";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors, Typography, BorderRadius } from "@/constants/theme";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { ProgressRing } from "@/components/ProgressRing";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ContactLogModal } from "@/components/ContactLogModal";
import { FadeOutTop } from "@/components/FadeOutTop";
import { ScalePressable } from "@/components/ScalePressable";
import { LiquidBackground } from "@/components/LiquidBackground";
import { GrowthTree } from "@/components/GrowthTree";
import { SolarArc } from "@/components/SolarArc";
import { storage } from "@/utils/storage";
import { calculateCurrentDay, isSameDay } from "@/utils/dateHelpers";
import { UserProgress } from "@/types";

type FeatureCard = {
  title: string;
  description: string;
  icon: keyof typeof Feather.glyphMap;
  route: string;
  color: string;
  isPremium?: boolean;
};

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

  const handleFeaturePress = (route: string) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate(route);
  };

  const handleSettingsPress = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Settings");
  };

  const healingTools: FeatureCard[] = [
    {
      title: "Healing Programs",
      description: "Structured journeys to guide your healing",
      icon: "compass",
      route: "Programs",
      color: Colors.light.peach400,
    },
    {
      title: "Insights & Progress",
      description: "Track your mood trends and milestones",
      icon: "bar-chart-2",
      route: "Insights",
      color: Colors.light.sage,
    },
  ];

  const supportTools: FeatureCard[] = [
    {
      title: "Co-Parenting Tools",
      description: "Calendar and interaction tracking",
      icon: "users",
      route: "CoParenting",
      color: Colors.light.peach300,
      isPremium: true,
    },
    {
      title: "Community & Live Sessions",
      description: "Connect with others on similar journeys",
      icon: "heart",
      route: "Community",
      color: Colors.light.coral,
      isPremium: true,
    },
  ];

  const renderFeatureCard = (feature: FeatureCard) => (
    <ScalePressable
      key={feature.route}
      onPress={() => handleFeaturePress(feature.route)}
      style={styles.featureCard}
    >
      <GlassCard style={styles.featureCardInner}>
        <View style={styles.featureCardContent}>
          <View
            style={[styles.featureIcon, { backgroundColor: feature.color }]}
          >
            <Feather name={feature.icon} size={24} color="#FFFFFF" />
          </View>
          <View style={styles.featureText}>
            <View style={styles.featureTitleRow}>
              <ThemedText style={styles.featureTitle}>
                {feature.title}
              </ThemedText>
              {feature.isPremium && (
                <View style={styles.premiumBadge}>
                  <Feather
                    name="star"
                    size={12}
                    color={Colors.light.peach500}
                  />
                  <ThemedText style={styles.premiumText}>PRO</ThemedText>
                </View>
              )}
            </View>
            <ThemedText style={styles.featureDescription}>
              {feature.description}
            </ThemedText>
          </View>
          <Feather
            name="chevron-right"
            size={20}
            color={Colors.light.textTertiary}
          />
        </View>
      </GlassCard>
    </ScalePressable>
  );

  const renderStatCard = (
    title: string,
    value: string | number,
    label: string,
    icon: keyof typeof Feather.glyphMap,
  ) => (
    <GlassCard style={styles.statCard}>
      <View style={styles.statHeader}>
        <View style={styles.statIconContainer}>
          <Feather name={icon} size={20} color={Colors.light.peach500} />
        </View>
        {value === 0 || value === "0" ? (
          <View style={styles.emptyStateBadge}>
            <ThemedText style={styles.emptyStateText}>Start</ThemedText>
          </View>
        ) : null}
      </View>
      <View style={styles.statContent}>
        <ThemedText style={styles.statValue}>{value}</ThemedText>
        <ThemedText style={styles.statLabel}>{label}</ThemedText>
      </View>
    </GlassCard>
  );

  return (
    <>
      <LiquidBackground />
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

          <View style={styles.sanctuaryContainer}>
            <View style={styles.ringContainer}>
              <ProgressRing
                progress={noContactDays}
                size={200}
                strokeWidth={15}
                mode="days"
              />
            </View>
            <GrowthTree streak={noContactDays} />
            <View style={styles.treeLabelContainer}>
              <ThemedText style={styles.treeLabel}>
                {noContactDays} Days of Growth
              </ThemedText>
              <PrimaryButton
                title="Log Contact"
                onPress={() => setShowContactModal(true)}
                style={styles.logContactButton}
              />
            </View>
          </View>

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
              disabled={!!alreadyCheckedIn}
            />
            {progress.checkInStreak > 0 && (
              <ThemedText style={styles.streakInfo}>
                Current streak: {progress.checkInStreak} days
              </ThemedText>
            )}
          </GlassCard>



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

          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Healing Tools</ThemedText>
            <View style={styles.featureCards}>
              {healingTools.map(renderFeatureCard)}
            </View>
          </View>

          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Support Tools</ThemedText>
            <View style={styles.featureCards}>
              {supportTools.map(renderFeatureCard)}
            </View>
          </View>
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
    padding: Spacing.md,
  },
  content: {
    gap: Spacing.xl,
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
  sanctuaryContainer: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 400,
    position: "relative",
  },
  ringContainer: {
    position: "absolute",
    top: 40,
    alignSelf: "center",
    zIndex: 20,
    elevation: 20, // For Android
  },
  treeLabelContainer: {
    position: "absolute",
    bottom: 20,
    alignItems: "center",
    width: "100%",
    paddingHorizontal: Spacing.xl,
  },
  treeLabel: {
    ...Typography.h2,
    color: Colors.light.text,
    marginBottom: Spacing.md,
  },
  logContactButton: {
    width: "auto",
    minWidth: 120,
    height: 40,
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
    padding: Spacing.md,
    gap: Spacing.sm,
    minHeight: 120,
    justifyContent: "space-between",
  },
  statHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  statIconContainer: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyStateBadge: {
    backgroundColor: Colors.light.peach50,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
  },
  emptyStateText: {
    ...Typography.caption,
    color: Colors.light.peach500,
    fontWeight: "600",
  },
  statContent: {
    gap: 4,
  },
  statValue: {
    ...Typography.display,
    fontSize: 32,
    color: Colors.light.text,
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
  section: {
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.light.text,
    marginBottom: Spacing.md,
  },
  featureCards: {
    gap: Spacing.md,
  },
  featureCard: {
    width: "100%",
    marginBottom: Spacing.sm,
  },
  featureCardInner: {
    flex: 1,
    padding: 0,
    justifyContent: "center",
  },
  featureCardContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    gap: Spacing.md,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    flex: 1,
  },
  featureTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  featureTitle: {
    ...Typography.h4,
    color: Colors.light.text,
  },
  featureDescription: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  premiumBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.light.peach50,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  premiumText: {
    ...Typography.caption,
    color: Colors.light.peach500,
    fontWeight: "700",
  },
});
