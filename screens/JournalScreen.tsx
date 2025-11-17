import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { format } from "date-fns";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors, Typography, BorderRadius } from "@/constants/theme";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { GlassInput } from "@/components/GlassInput";
import { PrimaryButton } from "@/components/PrimaryButton";
import { storage } from "@/utils/storage";
import { JournalEntry } from "@/types";

const moods: Array<{ value: JournalEntry["mood"]; label: string; icon: string }> = [
  { value: "great", label: "Great", icon: "smile" },
  { value: "good", label: "Good", icon: "meh" },
  { value: "okay", label: "Okay", icon: "minus" },
  { value: "difficult", label: "Difficult", icon: "frown" },
  { value: "struggling", label: "Struggling", icon: "x" },
];

export default function JournalScreen() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [selectedMood, setSelectedMood] = useState<JournalEntry["mood"]>("okay");
  const [content, setContent] = useState("");

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    const loadedEntries = await storage.getJournalEntries();
    setEntries(loadedEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const handleSaveEntry = async () => {
    if (!content.trim()) return;

    if (Platform.OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      mood: selectedMood,
      content: content.trim(),
    };

    const updatedEntries = [newEntry, ...entries];
    setEntries(updatedEntries);
    await storage.saveJournalEntries(updatedEntries);

    const progress = await storage.getUserProgress();
    await storage.saveUserProgress({
      ...progress,
      totalJournalEntries: updatedEntries.length,
    });

    setContent("");
    setSelectedMood("okay");
    setShowNewEntry(false);
  };

  const getMoodColor = (mood: JournalEntry["mood"]) => {
    switch (mood) {
      case "great":
        return Colors.light.sage;
      case "good":
        return Colors.light.peach300;
      case "okay":
        return Colors.light.peach500;
      case "difficult":
        return Colors.light.peach700;
      case "struggling":
        return Colors.light.coral;
    }
  };

  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>Journal</ThemedText>
          <ThemedText style={styles.subtitle}>
            Reflect on your journey and track your progress
          </ThemedText>
        </View>

        {!showNewEntry && (
          <PrimaryButton
            title="New Entry"
            onPress={() => setShowNewEntry(true)}
            style={styles.newEntryButton}
          />
        )}

        {showNewEntry && (
          <GlassCard style={styles.newEntryCard}>
            <ThemedText style={styles.cardTitle}>How are you feeling?</ThemedText>
            
            <View style={styles.moodSelector}>
              {moods.map((mood) => (
                <Pressable
                  key={mood.value}
                  onPress={() => {
                    setSelectedMood(mood.value);
                    if (Platform.OS === "ios") {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                  }}
                  style={[
                    styles.moodButton,
                    selectedMood === mood.value && styles.moodButtonSelected,
                  ]}
                >
                  <Feather
                    name={mood.icon as any}
                    size={24}
                    color={
                      selectedMood === mood.value
                        ? Colors.light.textOnPeach
                        : getMoodColor(mood.value)
                    }
                  />
                  <ThemedText
                    style={[
                      styles.moodLabel,
                      selectedMood === mood.value && styles.moodLabelSelected,
                    ]}
                  >
                    {mood.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            <GlassInput
              value={content}
              onChangeText={setContent}
              placeholder="Write about your day, your feelings, or anything on your mind..."
              multiline
              numberOfLines={6}
              style={styles.entryInput}
            />

            <View style={styles.entryActions}>
              <PrimaryButton
                title="Save Entry"
                onPress={handleSaveEntry}
                style={styles.saveButton}
              />
              <Pressable onPress={() => setShowNewEntry(false)} style={styles.cancelButton}>
                <ThemedText style={styles.cancelText}>Cancel</ThemedText>
              </Pressable>
            </View>
          </GlassCard>
        )}

        {entries.length > 0 && (
          <View style={styles.entriesList}>
            <ThemedText style={styles.sectionTitle}>Past Entries</ThemedText>
            {entries.map((entry) => (
              <GlassCard key={entry.id} style={styles.entryCard}>
                <View style={styles.entryHeader}>
                  <View style={styles.entryMood}>
                    <View
                      style={[
                        styles.moodIndicator,
                        { backgroundColor: getMoodColor(entry.mood) },
                      ]}
                    />
                    <ThemedText style={styles.entryDate}>
                      {format(new Date(entry.date), "MMM d, yyyy")}
                    </ThemedText>
                  </View>
                </View>
                <ThemedText style={styles.entryContent}>{entry.content}</ThemedText>
              </GlassCard>
            ))}
          </View>
        )}

        {entries.length === 0 && !showNewEntry && (
          <GlassCard>
            <ThemedText style={styles.emptyText}>
              Start your journaling journey today. Writing can help process your emotions and track your healing progress.
            </ThemedText>
          </GlassCard>
        )}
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
  newEntryButton: {
    marginTop: 0,
  },
  newEntryCard: {
    gap: Spacing.lg,
  },
  cardTitle: {
    ...Typography.h3,
    color: Colors.light.text,
  },
  moodSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  moodButton: {
    flex: 1,
    minWidth: "30%",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
    backgroundColor: Colors.light.glass,
  },
  moodButtonSelected: {
    backgroundColor: Colors.light.peach500,
    borderColor: Colors.light.peach500,
  },
  moodLabel: {
    ...Typography.bodySmall,
    color: Colors.light.text,
    marginTop: Spacing.xs,
  },
  moodLabelSelected: {
    color: Colors.light.textOnPeach,
  },
  entryInput: {
    minHeight: 120,
  },
  entryActions: {
    flexDirection: "row",
    gap: Spacing.md,
    alignItems: "center",
  },
  saveButton: {
    flex: 1,
  },
  cancelButton: {
    padding: Spacing.md,
  },
  cancelText: {
    ...Typography.button,
    color: Colors.light.peach500,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.light.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  entriesList: {
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  entryCard: {
    gap: Spacing.md,
  },
  entryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  entryMood: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  moodIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  entryDate: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
  },
  entryContent: {
    ...Typography.body,
    color: Colors.light.text,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
});
