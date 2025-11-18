import React, { useEffect } from "react";
import { View, StyleSheet, Platform } from "react-native";
import {
  Canvas,
  Path,
  Skia,
  Paint,
  vec,
  SweepGradient,
} from "@shopify/react-native-skia";
import Animated, {
  useSharedValue,
  withTiming,
  withRepeat,
  withSequence,
  useDerivedValue,
  Easing,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Typography } from "@/constants/theme";

interface ProgressRingProps {
  progress: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  showPercentage?: boolean;
  mode?: "percentage" | "days";
}

export function ProgressRing({
  progress,
  size = 120,
  strokeWidth = 12,
  showPercentage = true,
  mode = "percentage",
}: ProgressRingProps) {
  const progressValue = useSharedValue(0);
  const breathing = useSharedValue(1);
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;

  useEffect(() => {
    progressValue.value = withTiming(progress / 100, { duration: 1500 });

    breathing.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    if (Platform.OS === "ios" && progress === 100) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [progress]);

  const path = React.useMemo(() => {
    const p = Skia.Path.Make();
    p.addCircle(center, center, radius);
    return p;
  }, [center, radius]);

  const animatedPath = useDerivedValue(() => {
    const p = Skia.Path.Make();
    p.addArc(
      { x: center - radius, y: center - radius, width: radius * 2, height: radius * 2 },
      -90,
      360 * progressValue.value
    );
    return p;
  });

  const transform = useDerivedValue(() => [{ scale: breathing.value }]);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Canvas style={{ width: size, height: size }}>
        {/* Background Ring */}
        <Path
          path={path}
          color={Colors.light.peach100}
          style="stroke"
          strokeWidth={strokeWidth}
          strokeCap="round"
        />
        {/* Progress Ring */}
        <Path
          path={animatedPath}
          color={Colors.light.peach500}
          style="stroke"
          strokeWidth={strokeWidth}
          strokeCap="round"
        />
      </Canvas>

      {showPercentage && (
        <View style={styles.textContainer}>
          {mode === "days" ? (
            <>
              <ThemedText style={styles.daysNumber}>
                {Math.round(progress)}
              </ThemedText>
              <ThemedText style={styles.daysLabel}>Days</ThemedText>
            </>
          ) : (
            <ThemedText style={styles.percentage}>
              {Math.round(progress)}%
            </ThemedText>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  textContainer: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  percentage: {
    ...Typography.h2,
    color: Colors.light.peach500,
  },
  daysNumber: {
    ...Typography.h1,
    color: Colors.light.peach500,
    fontWeight: "700",
  },
  daysLabel: {
    ...Typography.caption,
    color: Colors.light.peach400,
    marginTop: -4,
  },
});
