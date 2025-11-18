import React from "react";
import { Pressable, StyleSheet, ViewStyle, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import {
  Colors,
  BorderRadius,
  Spacing,
  Typography,
  Shadows,
  Gradients,
} from "@/constants/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PrimaryButtonProps {
  onPress: () => void;
  title: string;
  style?: ViewStyle;
  disabled?: boolean;
}

export function PrimaryButton({
  onPress,
  title,
  style,
  disabled = false,
}: PrimaryButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled && Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    scale.value = withSpring(0.94, {
      damping: 15,
      stiffness: 300,
    });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: 12,
      stiffness: 200,
      overshootClamping: false,
    });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[animatedStyle, style]}
      accessibilityRole="button"
    >
      <LinearGradient
        colors={
          disabled
            ? [Colors.light.textDisabled, Colors.light.textDisabled]
            : Gradients.peachPrimary
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <ThemedText style={styles.text}>{title}</ThemedText>
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  gradient: {
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
    ...Shadows.button,
  },
  text: {
    ...Typography.button,
    color: Colors.light.textOnPeach,
  },
});
