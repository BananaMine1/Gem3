import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors, Typography, BorderRadius } from "@/constants/theme";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { storage } from "@/utils/storage";
import { Script } from "@/types";

const categoryColors: Record<Script["category"], string> = {
  "co-parenting": Colors.light.sage,
  legal: Colors.light.lavender,
  emotional: Colors.light.peach500,
  boundaries: Colors.light.coral,
};

const categoryIcons: Record<Script["category"], string> = {
  "co-parenting": "users",
  legal: "briefcase",
  emotional: "heart",
  boundaries: "shield",
  "self-care": "heart",
  communication: "message-square",
  financial: "dollar-sign",
};

export default function ScriptsScreen() {
  const [scripts, setScripts] = useState<Script[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<
    Script["category"] | "all"
  >("all");

  useEffect(() => {
    loadScripts();
  }, []);

  const loadScripts = async () => {
    const loadedScripts = await storage.getScripts();
    setScripts(loadedScripts);
  };

  const handleToggleExpand = (id: string) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setExpandedId(expandedId === id ? null : id);
  };

  const filteredScripts =
    selectedCategory === "all"
      ? scripts
      : scripts.filter((s) => s.category === selectedCategory);

  const categories: Array<{
    value: Script["category"] | "all";
    label: string;
  }> = [
      { value: "all", label: "All" },
      { value: "co-parenting", label: "Co-Parenting" },
      { value: "legal", label: "Legal" },
      { value: "emotional", label: "Emotional" },
      { value: "boundaries", label: "Boundaries" },
    ];

  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>Conversation Scripts</ThemedText>
          <ThemedText style={styles.subtitle}>
            Prepared responses for difficult conversations
          </ThemedText>
        </View>

        <View style={styles.categoryFilter}>
          {categories.map((cat) => (
            <Pressable
              key={cat.value}
              onPress={() => {
                setSelectedCategory(cat.value);
                if (Platform.OS === "ios") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
              }}
              style={[
                styles.categoryButton,
                selectedCategory === cat.value && styles.categoryButtonSelected,
              ]}
            >
              <ThemedText
                style={[
                  styles.categoryLabel,
                  selectedCategory === cat.value &&
                  styles.categoryLabelSelected,
                ]}
              >
                {cat.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        <View style={styles.scriptsList}>
          {filteredScripts.map((script) => {
            const isExpanded = expandedId === script.id;

            return (
              <Pressable
                key={script.id}
                onPress={() => handleToggleExpand(script.id)}
              >
                <GlassCard style={styles.scriptCard}>
                  <View style={styles.scriptHeader}>
                    <View style={styles.scriptHeaderContent}>
                      <View
                        style={[
                          styles.categoryIcon,
                          { backgroundColor: categoryColors[script.category] },
                        ]}
                      >
                        <Feather
                          name={categoryIcons[script.category] as any}
                          size={18}
                          color={Colors.light.textOnPeach}
                        />
                      </View>
                      <View style={styles.scriptInfo}>
                        <ThemedText style={styles.scriptTitle}>
                          {script.title}
                        </ThemedText>
                        <ThemedText style={styles.scriptSituation}>
                          {script.situation}
                        </ThemedText>
                      </View>
                    </View>
                    <Feather
                      name={isExpanded ? "chevron-up" : "chevron-down"}
                      size={24}
                      color={Colors.light.textTertiary}
                    />
                  </View>

                  {isExpanded && (
                    <View style={styles.scriptContent}>
                      <View style={styles.scriptTextContainer}>
                        <ThemedText style={styles.scriptLabel}>
                          Script:
                        </ThemedText>
                        <ThemedText style={styles.scriptText}>
                          {script.script}
                        </ThemedText>
                      </View>
                    </View>
                  )}
                </GlassCard>
              </Pressable>
            );
          })}
        </View>

        {filteredScripts.length === 0 && (
          <GlassCard>
            <ThemedText style={styles.emptyText}>
              No scripts found in this category.
            </ThemedText>
          </GlassCard>
        )}
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.md,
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
  categoryFilter: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  categoryButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
    backgroundColor: "transparent",
  },
  categoryButtonSelected: {
    backgroundColor: Colors.light.peach500,
    borderColor: Colors.light.peach500,
  },
  categoryLabel: {
    ...Typography.bodySmall,
    color: Colors.light.text,
    fontWeight: "600",
  },
  categoryLabelSelected: {
    color: Colors.light.textOnPeach,
  },
  scriptsList: {
    gap: Spacing.md,
  },
  scriptCard: {
    gap: Spacing.md,
  },
  scriptHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scriptHeaderContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  scriptInfo: {
    flex: 1,
  },
  scriptTitle: {
    ...Typography.body,
    fontWeight: "600",
    color: Colors.light.text,
  },
  scriptSituation: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  scriptContent: {
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.light.glassBorder,
  },
  scriptTextContainer: {
    gap: Spacing.sm,
  },
  scriptLabel: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  scriptText: {
    ...Typography.body,
    color: Colors.light.text,
    lineHeight: 24,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
});
