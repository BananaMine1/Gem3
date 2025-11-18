import React from "react";
import { View, StyleSheet, ViewStyle, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  SensorType,
  useAnimatedSensor,
} from "react-native-reanimated";
import { Colors, BorderRadius, Shadows, Gradients, Spacing } from "@/constants/theme";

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

  const containerStyle = [styles.container, style];

  // Tilt Logic
  const sensor = useAnimatedSensor(SensorType.GYROSCOPE);

  const animatedGradientStyle = useAnimatedStyle(() => {
    const { x, y } = sensor.sensor.value;
    // Map rotation to translation
    return {
      transform: [
        { translateX: withSpring(y * 20) }, // Tilt left/right moves gradient
        { translateY: withSpring(x * 20) }, // Tilt up/down moves gradient
      ],
    };
  });

  return (
    <View style={containerStyle}>
      <BlurView
        intensity={blurIntensity}
        tint="light"
        style={[styles.blur, { backgroundColor }]}
      >
        <Animated.View style={[StyleSheet.absoluteFill, styles.sheenContainer, animatedGradientStyle]}>
          <LinearGradient
            colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.4)", "rgba(255,255,255,0)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {Platform.OS === "android" && (
          <LinearGradient
            colors={Gradients.glassShimmer}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.androidGradient}
          />
        )}
        <View style={styles.content}>{children}</View>
      </BlurView>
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
    flex: 1, // Ensure BlurView fills the container
  },
  sheenContainer: {
    opacity: 0.5,
  },
  androidGradient: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.6,
  },
  content: {
    padding: Spacing.lg,
  },
});
