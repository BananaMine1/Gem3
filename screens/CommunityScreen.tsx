import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Platform, Linking, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { format } from "date-fns";
import { ThemedText } from "@/components/ThemedText";
import { GlassCard } from "@/components/GlassCard";
import { CampfireBackground } from "@/components/CampfireBackground";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import { storage } from "@/utils/storage";
import { CommunityStory, LiveSession, Entitlement } from "@/types";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CommunityScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const [stories, setStories] = useState<CommunityStory[]>([]);
  const [liveSessions, setLiveSessions] = useState<LiveSession[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [storiesData, sessionsData, entitlementsData] = await Promise.all([
      storage.getCommunityStories(),
      storage.getLiveSessions(),
      storage.getEntitlements(),
    ]);

    setStories(storiesData);
    setLiveSessions(sessionsData);
    setEntitlements(entitlementsData);
  };

  const handleStoryPress = (story: CommunityStory) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("StoryDetail", { storyId: story.id });
  };

  const handleJoinSession = async (session: LiveSession) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    if (session.isPremium && !entitlements?.liveSessions) {
      navigation.navigate("Paywall");
      return;
    }

    const supported = await Linking.canOpenURL(session.joinUrl);
    if (supported) {
      await Linking.openURL(session.joinUrl);
    }
  };

  const filteredStories = stories.filter(
    (story) =>
      selectedCategory === "all" || story.category === selectedCategory,
  );

  const upcomingSessions = liveSessions
    .filter((session) => new Date(session.startTime) > new Date())
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );

  const categories = [
    { id: "all", label: "All Sparks" },
    { id: "success", label: "Success" },
    { id: "insight", label: "Insights" },
    { id: "tip", label: "Tips" },
  ];

  return (
    <View style={styles.container}>
      <CampfireBackground />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.lg, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <ThemedText style={styles.title}>The Campfire</ThemedText>
          <ThemedText style={styles.subtitle}>
            Gather around to share warmth and wisdom
          </ThemedText>
        </View>

        {/* Live Sessions */}
        {upcomingSessions.length > 0 && (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Live Gathering</ThemedText>
            {upcomingSessions.map((session) => (
              <GlassCard key={session.id} style={styles.sessionCard}>
                <View style={styles.sessionHeader}>
                  <ThemedText style={styles.sessionTitle}>{session.title}</ThemedText>
                  <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <ThemedText style={styles.liveText}>LIVE SOON</ThemedText>
                  </View>
                </View>
                <ThemedText style={styles.sessionHost}>with {session.hostName}</ThemedText>
                <Pressable onPress={() => handleJoinSession(session)} style={styles.joinButton}>
                  <ThemedText style={styles.joinButtonText}>Join Circle</ThemedText>
                </Pressable>
              </GlassCard>
            ))}
          </View>
        )}

        {/* Filter */}
        <View style={styles.filterContainer}>
          {categories.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCategory(cat.id)}
              style={[styles.filterChip, selectedCategory === cat.id && styles.filterChipActive]}
            >
              <ThemedText style={[styles.filterText, selectedCategory === cat.id && styles.filterTextActive]}>
                {cat.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        {/* Stories as Sparks */}
        <View style={styles.sparksGrid}>
          {filteredStories.map((story) => (
            <Pressable key={story.id} onPress={() => handleStoryPress(story)} style={styles.sparkWrapper}>
              <GlassCard style={styles.sparkCard}>
                <View style={styles.sparkHeader}>
                  <View style={styles.avatarPlaceholder}>
                    <ThemedText style={styles.avatarText}>{story.author[0]}</ThemedText>
                  </View>
                  <View>
                    <ThemedText style={styles.sparkAuthor}>{story.author}</ThemedText>
                    <ThemedText style={styles.sparkDate}>{format(new Date(story.publishedAt), "MMM d")}</ThemedText>
                  </View>
                </View>
                <ThemedText style={styles.sparkTitle}>{story.title}</ThemedText>
                <ThemedText style={styles.sparkExcerpt} numberOfLines={3}>{story.excerpt}</ThemedText>
                <View style={styles.sparkFooter}>
                  <Feather name="heart" size={16} color={Colors.light.peach500} />
                  {/* <ThemedText style={styles.sparkLikes}>{story.likes}</ThemedText> */}
                </View>
              </GlassCard>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A", // Fallback
  },
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xl,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.display,
    color: "#FDBA74", // Orange-200
    textAlign: "center",
    textShadowColor: "rgba(234, 88, 12, 0.5)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: "#94A3B8", // Slate-400
    textAlign: "center",
    marginTop: Spacing.xs,
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    color: "#E2E8F0", // Slate-200
  },
  sessionCard: {
    backgroundColor: "rgba(30, 41, 59, 0.7)", // Darker glass
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  sessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sessionTitle: {
    ...Typography.h3,
    color: "#F8FAFC",
  },
  sessionHost: {
    ...Typography.body,
    color: "#94A3B8",
    marginBottom: Spacing.md,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(234, 88, 12, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#F97316",
  },
  liveText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#F97316",
  },
  joinButton: {
    backgroundColor: "rgba(249, 115, 22, 0.2)",
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(249, 115, 22, 0.5)",
  },
  joinButtonText: {
    ...Typography.button,
    color: "#FDBA74",
  },
  filterContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  filterChipActive: {
    backgroundColor: "rgba(249, 115, 22, 0.2)",
    borderColor: "#F97316",
  },
  filterText: {
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#FDBA74",
  },
  sparksGrid: {
    gap: Spacing.md,
  },
  sparkWrapper: {
    marginBottom: Spacing.sm,
  },
  sparkCard: {
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    borderColor: "rgba(255, 255, 255, 0.05)",
    padding: Spacing.lg,
  },
  sparkHeader: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#E2E8F0",
    fontWeight: "bold",
  },
  sparkAuthor: {
    ...Typography.bodySmall,
    color: "#E2E8F0",
    fontWeight: "600",
  },
  sparkDate: {
    fontSize: 10,
    color: "#64748B",
  },
  sparkTitle: {
    ...Typography.h4,
    color: "#F1F5F9",
    marginBottom: 4,
  },
  sparkExcerpt: {
    ...Typography.bodySmall,
    color: "#94A3B8",
    lineHeight: 20,
  },
  sparkFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: Spacing.md,
  },
  sparkLikes: {
    fontSize: 12,
    color: "#FDBA74",
  },
});
