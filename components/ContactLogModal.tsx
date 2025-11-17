import React from "react";
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  Platform,
  Dimensions,
} from "react-native";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { GlassCard } from "@/components/GlassCard";
import {
  Colors,
  BorderRadius,
  Spacing,
  Typography,
  Shadows,
} from "@/constants/theme";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface ContactLogModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ContactLogModal({
  visible,
  onClose,
  onConfirm,
}: ContactLogModalProps) {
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

  const handleConfirm = () => {
    if (Platform.OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    onConfirm();
  };

  const handleCancel = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={styles.container}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <Animated.View style={[styles.modalContent, modalStyle]}>
          <GlassCard intensity="heavy" style={styles.card}>
            <View style={styles.header}>
              <ThemedText style={styles.title}>Log a contact event?</ThemedText>
            </View>

            <View style={styles.body}>
              <ThemedText style={styles.warning}>
                This will reset your no-contact streak to 0 days.
              </ThemedText>
              <ThemedText style={styles.description}>
                Your longest streak will be preserved for your records.
              </ThemedText>
            </View>

            <View style={styles.actions}>
              <Pressable
                onPress={handleCancel}
                style={styles.cancelButton}
                android_ripple={{ color: Colors.light.peach200 }}
              >
                <ThemedText style={styles.cancelText}>Cancel</ThemedText>
              </Pressable>

              <Pressable
                onPress={handleConfirm}
                style={styles.confirmButton}
                android_ripple={{ color: Colors.light.coral }}
              >
                <ThemedText style={styles.confirmText}>Log Contact</ThemedText>
              </Pressable>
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
  title: {
    ...Typography.h3,
    color: Colors.light.text,
    textAlign: "center",
  },
  body: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  warning: {
    ...Typography.body,
    color: Colors.light.coral,
    textAlign: "center",
    fontWeight: "600",
  },
  description: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.md,
    padding: Spacing.lg,
    paddingTop: Spacing.md,
  },
  cancelButton: {
    flex: 1,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.light.glass,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.glass,
  },
  cancelText: {
    ...Typography.button,
    color: Colors.light.text,
  },
  confirmButton: {
    flex: 1,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.light.coral,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.button,
  },
  confirmText: {
    ...Typography.button,
    color: Colors.light.textOnPeach,
  },
});
