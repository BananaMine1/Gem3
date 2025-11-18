import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Platform } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { format } from "date-fns";
import { ThemedText } from "@/components/ThemedText";
import { MoodCalendar } from "@/components/MoodCalendar";
import { JournalEntryModal } from "@/components/JournalEntryModal";
import {
  Spacing,
  Colors,
  Typography,
  BorderRadius,
  MoodColors,
} from "@/constants/theme";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { GlassInput } from "@/components/GlassInput";
import { PrimaryButton } from "@/components/PrimaryButton";
import { FadeOutTop } from "@/components/FadeOutTop";
import { UnsentLetter } from "@/components/UnsentLetter";
import { storage } from "@/utils/storage";
import { JournalEntry } from "@/types";

const moods: Array<{
  value: JournalEntry["mood"];
  label: string;
  icon: string;
}> = [
    { value: "great", label: "Great", icon: "smile" },
    { value: "good", label: "Good", icon: "meh" },
    { value: "okay", label: "Okay", icon: "minus" },
    { value: "difficult", label: "Difficult", icon: "frown" },
    { value: "struggling", label: "Struggling", icon: "x" },
  ];

export default function JournalScreen() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [selectedMood, setSelectedMood] =
    useState<JournalEntry["mood"]>("okay");
  const [content, setContent] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "calendar" | "unsent">("list");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<
    JournalEntry | undefined
  >();
  const [showEntryModal, setShowEntryModal] = useState(false);

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    const loadedEntries = await storage.getJournalEntries();
    setEntries(
      loadedEntries.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      ),
    );
  };

  const handleSaveEntry = async () => {
    if (!content.trim()) return;

    if (Platform.OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    // Use selectedDate if creating from calendar, otherwise use today
    const entryDate = selectedDate || new Date();

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: entryDate.toISOString(),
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
    setSelectedDate(null);
  };

  const getMoodColor = (mood: JournalEntry["mood"]) => {
    return MoodColors[mood];
  };

  const handleDatePress = (date: Date, entry?: JournalEntry) => {
    setSelectedDate(date);
    setSelectedEntry(entry);
    setShowEntryModal(true);
  };

  const handleEditEntry = () => {
    setShowEntryModal(false);
    setShowNewEntry(true);
    if (selectedEntry) {
      setContent(selectedEntry.content);
      setSelectedMood(selectedEntry.mood);
    }
  };

  const handleCreateEntry = () => {
    setShowEntryModal(false);
    setShowNewEntry(true);
    // Keep selectedDate so the entry is created for that date
  };

  const toggleViewMode = (mode: "list" | "calendar" | "unsent") => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setViewMode(mode);
  };

  return (
    <>
      <ScreenScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Spacing.bottomScroll },
        ]}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>Journal</ThemedText>
            <ThemedText style={styles.subtitle}>
              Reflect on your journey and track your progress
            </ThemedText>
          </View>

          <View style={styles.viewToggle}>
            <Pressable
              onPress={() => toggleViewMode("list")}
              style={[
                styles.toggleButton,
                viewMode === "list" && styles.toggleButtonActive,
              ]}
            >
              <Feather
                name="list"
                size={20}
                color={
                  viewMode === "list"
                    ? Colors.light.textOnPeach
                    : Colors.light.peach500
                }
              />
              <ThemedText
                style={[
                  styles.toggleText,
                  viewMode === "list" && styles.toggleTextActive,
                ]}
              >
                List
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => toggleViewMode("calendar")}
              style={[
                styles.toggleButton,
                viewMode === "calendar" && styles.toggleButtonActive,
              ]}
            >
              <Feather
                name="calendar"
                size={20}
                color={
                  viewMode === "calendar"
                    ? Colors.light.textOnPeach
                    : Colors.light.peach500
                }
              />
              <ThemedText
                style={[
                  styles.toggleText,
                  viewMode === "calendar" && styles.toggleTextActive,
                ]}
              >
                Calendar
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => toggleViewMode("unsent")}
              style={[
                styles.toggleButton,
                viewMode === "unsent" && styles.toggleButtonActive,
              ]}
            >
              <Feather
                name="trash-2" // Changed from 'flame' to 'trash-2' as flame might not exist in this version
                size={20}
                color={
                  viewMode === "unsent"
                    ? Colors.light.textOnPeach
                    : Colors.light.peach500
                }
              />
              <ThemedText
                style={[
                  styles.toggleText,
                  viewMode === "unsent" && styles.toggleTextActive,
                ]}
              >
                Burn
              </ThemedText>
            </Pressable>
          </View>

          {viewMode === "unsent" ? (
            <View style={styles.unsentContainer}>
              <UnsentLetter
                onBurnComplete={() => {
                  setViewMode("list");
                  if (Platform.OS === "ios") {
                    Haptics.notificationAsync(
                      Haptics.NotificationFeedbackType.Success,
                    );
                  }
                }}
              />
            </View>
          ) : viewMode === "calendar" ? (
            <MoodCalendar entries={entries} onDatePress={handleDatePress} />
          ) : (
            <>
              {!showNewEntry && (
                <PrimaryButton
                  title="New Entry"
                  onPress={() => setShowNewEntry(true)}
                  style={styles.newEntryButton}
                />
              )}

              {showNewEntry && (
                <GlassCard style={styles.newEntryCard}>
                  <ThemedText style={styles.cardTitle}>
                    How are you feeling?
                  </ThemedText>

                  <View style={styles.moodSelector}>
                    {moods.map((mood) => (
                      <Pressable
                        key={mood.value}
                        onPress={() => {
                          setSelectedMood(mood.value);
                          if (Platform.OS === "ios") {
                            Haptics.impactAsync(
                              Haptics.ImpactFeedbackStyle.Light,
                            );
                          }
                        }}
                        style={[
                          styles.moodButton,
                          selectedMood === mood.value &&
                          styles.moodButtonSelected,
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
                            selectedMood === mood.value &&
                            styles.moodLabelSelected,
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
                    style={[styles.entryInput, styles.infiniteCanvas] as any}
                  />

                  <View style={styles.entryActions}>
                    <PrimaryButton
                      title="Save Entry"
                      onPress={handleSaveEntry}
                      style={styles.saveButton}
                    />
                    <Pressable
                      onPress={() => setShowNewEntry(false)}
                      style={styles.cancelButton}
                    >
                      <ThemedText style={styles.cancelText}>Cancel</ThemedText>
                    </Pressable>
                  </View>
                </GlassCard>
              )}

              {entries.length > 0 && (
                <View style={styles.entriesList}>
                  <ThemedText style={styles.sectionTitle}>
                    Past Entries
                  </ThemedText>
                  {entries.map((entry, index) => (
                    <Animated.View
                      key={entry.id}
                      entering={FadeInDown.delay(index * 100).springify()}
                    >
                      <GlassCard style={styles.entryCard}>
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
                        <ThemedText
                          style={styles.entryContent}
                          numberOfLines={2}
                        >
                          {entry.content}
                        </ThemedText>
                      </GlassCard>
                    </Animated.View>
                  ))}
                </View>
              )}

              {entries.length === 0 && !showNewEntry && (
                <GlassCard>
                  <ThemedText style={styles.emptyText}>
                    Start your journaling journey today. Writing can help process
                    your emotions and track your healing progress.
                  </ThemedText>
                </GlassCard>
              )}
            </>
          )}
        </View>
      </ScreenScrollView>

      <FadeOutTop />

      <JournalEntryModal
        visible={showEntryModal}
        date={selectedDate}
        entry={selectedEntry}
        onClose={() => setShowEntryModal(false)}
        onEdit={handleEditEntry}
        onCreate={handleCreateEntry}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.lg,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.bottomScroll,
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
  viewToggle: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  toggleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    padding: Spacing.md,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.light.glass,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
  },
  toggleButtonActive: {
    backgroundColor: Colors.light.peach500,
    borderColor: Colors.light.peach500,
  },
  toggleText: {
    ...Typography.button,
    fontSize: 14,
    color: Colors.light.peach500,
  },
  toggleTextActive: {
    color: Colors.light.textOnPeach,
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
  infiniteCanvas: {
    borderWidth: 0,
    backgroundColor: "transparent",
    fontSize: 18,
    lineHeight: 28,
  },
  unsentContainer: {
    height: 500,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.light.glass,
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
