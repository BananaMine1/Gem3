import React from "react";
import { View, StyleSheet, ViewStyle, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { Colors, BorderRadius, Shadows, Spacing } from "@/constants/theme";

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: "light" | "medium" | "heavy";
}

export function GlassCard({
  children,
  style,
  intensity = "light",
}: GlassCardProps) {
  const backgroundColor =
    intensity === "light"
      ? Colors.light.glass
      : intensity === "medium"
        ? Colors.light.glassMedium
        : Colors.light.glassHeavy;

  const blurIntensity =
    intensity === "light" ? 60 : intensity === "medium" ? 70 : 80;

  if (Platform.OS === "ios") {
    return (
      <View style={[styles.container, style]}>
        <BlurView intensity={blurIntensity} tint="light" style={styles.blur}>
          <View style={styles.content}>{children}</View>
        </BlurView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor }, style]}>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
    overflow: "hidden",
    ...Shadows.glass,
  },
  blur: {
    borderRadius: BorderRadius.lg,
  },
  content: {
    padding: Spacing.lg,
  },
});
