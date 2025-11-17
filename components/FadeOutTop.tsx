import React from "react";
import { StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors, Spacing } from "@/constants/theme";

export function FadeOutTop() {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={[
        Colors.light.backgroundRoot,
        `${Colors.light.backgroundRoot}ee`,
        `${Colors.light.backgroundRoot}cc`,
        `${Colors.light.backgroundRoot}88`,
        `${Colors.light.backgroundRoot}44`,
        `${Colors.light.backgroundRoot}00`,
      ]}
      style={[
        styles.fadeGradient,
        {
          top: 0,
          height: insets.top + Spacing["2xl"] + 20,
        },
      ]}
      pointerEvents="none"
    />
  );
}

const styles = StyleSheet.create({
  fadeGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 10,
  },
});
