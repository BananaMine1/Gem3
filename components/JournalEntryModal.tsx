import React from "react";
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  Platform,
  Dimensions,
  ScrollView,
} from "react-native";
import { format } from "date-fns";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { GlassCard } from "@/components/GlassCard";
import { JournalEntry } from "@/types";
import {
  Colors,
  MoodColors,
  BorderRadius,
  Spacing,
  Typography,
} from "@/constants/theme";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface JournalEntryModalProps {
  visible: boolean;
  date: Date | null;
  entry?: JournalEntry;
  onClose: () => void;
  onEdit?: () => void;
  onCreate?: () => void;
}

const MOOD_LABELS = {
  great: "Great",
  good: "Good",
  okay: "Okay",
  difficult: "Difficult",
  struggling: "Struggling",
};

export function JournalEntryModal({
  visible,
  date,
  entry,
  onClose,
  onEdit,
  onCreate,
}: JournalEntryModalProps) {
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 200 });
      translateY.value = withSpring(0, {
        damping: 25,
        stiffness: 300,
      });
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: 250 });
    }
  }, [visible]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleEdit = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onEdit?.();
  };

  const handleCreate = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onCreate?.();
  };

  const handleClose = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onClose();
  };

  if (!visible || !date) return null;

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={styles.container}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <Animated.View style={[styles.modalContent, modalStyle]}>
          <GlassCard intensity="heavy" style={styles.card}>
            <View style={styles.header}>
              <ThemedText style={styles.dateTitle}>
                {format(date, "EEEE, MMMM d, yyyy")}
              </ThemedText>
            </View>

            {entry ? (
              <ScrollView
                style={styles.body}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.moodIndicator}>
                  <View
                    style={[
                      styles.moodCircle,
                      { backgroundColor: MoodColors[entry.mood] },
                    ]}
                  />
                  <ThemedText style={styles.moodLabel}>
                    {MOOD_LABELS[entry.mood]}
                  </ThemedText>
                </View>

                {entry.prompt && (
                  <View style={styles.promptSection}>
                    <ThemedText style={styles.promptLabel}>Prompt:</ThemedText>
                    <ThemedText style={styles.promptText}>
                      {entry.prompt}
                    </ThemedText>
                  </View>
                )}

                <View style={styles.contentSection}>
                  <ThemedText style={styles.contentText}>
                    {entry.content}
                  </ThemedText>
                </View>
              </ScrollView>
            ) : (
              <View style={styles.emptyBody}>
                <ThemedText style={styles.emptyText}>
                  No entry for this day
                </ThemedText>
                <ThemedText style={styles.emptySubtext}>
                  Create a journal entry to track your mood and thoughts
                </ThemedText>
              </View>
            )}

            <View style={styles.actions}>
              <Pressable
                onPress={handleClose}
                style={styles.closeButton}
                android_ripple={{ color: Colors.light.peach200 }}
              >
                <ThemedText style={styles.closeText}>Close</ThemedText>
              </Pressable>

              {entry ? (
                <Pressable
                  onPress={handleEdit}
                  style={styles.editButton}
                  android_ripple={{ color: Colors.light.peach600 }}
                >
                  <ThemedText style={styles.editText}>Edit</ThemedText>
                </Pressable>
              ) : (
                <Pressable
                  onPress={handleCreate}
                  style={styles.editButton}
                  android_ripple={{ color: Colors.light.peach600 }}
                >
                  <ThemedText style={styles.editText}>Create Entry</ThemedText>
                </Pressable>
              )}
            </View>
          </GlassCard>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl + Spacing.lg,
    maxHeight: SCREEN_HEIGHT * 0.8,
  },
  card: {
    padding: 0,
  },
  header: {
    padding: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.glassBorder,
  },
  dateTitle: {
    ...Typography.h3,
    color: Colors.light.text,
    textAlign: "center",
  },
  body: {
    padding: Spacing.lg,
    maxHeight: SCREEN_HEIGHT * 0.5,
  },
  emptyBody: {
    padding: Spacing.xl,
    alignItems: "center",
    gap: Spacing.sm,
  },
  emptyText: {
    ...Typography.h4,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  emptySubtext: {
    ...Typography.body,
    color: Colors.light.textTertiary,
    textAlign: "center",
  },
  moodIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  moodCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.light.glassBorder,
  },
  moodLabel: {
    ...Typography.h4,
    color: Colors.light.text,
  },
  promptSection: {
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.light.glass,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
  },
  promptLabel: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    marginBottom: Spacing.xs,
  },
  promptText: {
    ...Typography.body,
    color: Colors.light.text,
    fontStyle: "italic",
  },
  contentSection: {
    marginBottom: Spacing.md,
  },
  contentText: {
    ...Typography.body,
    color: Colors.light.text,
    lineHeight: 24,
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.md,
    padding: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.light.glassBorder,
  },
  closeButton: {
    flex: 1,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.light.glass,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    ...Typography.button,
    color: Colors.light.text,
  },
  editButton: {
    flex: 1,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.light.peach500,
    alignItems: "center",
    justifyContent: "center",
  },
  editText: {
    ...Typography.button,
    color: Colors.light.textOnPeach,
  },
});
