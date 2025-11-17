import React, { useEffect } from "react";
import { View, StyleSheet, Platform } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withSpring,
  Easing,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Typography } from "@/constants/theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
  progress: number;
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
  const animatedProgress = useSharedValue(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    const targetProgress = Math.max(0, Math.min(100, progress));

    if (targetProgress >= 90) {
      animatedProgress.value = withTiming(targetProgress * 0.9, {
        duration: 1400,
        easing: Easing.out(Easing.cubic),
      });

      setTimeout(() => {
        animatedProgress.value = withSpring(targetProgress, {
          damping: 15,
          stiffness: 100,
        });
        if (Platform.OS === "ios" && targetProgress === 100) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }, 1400);
    } else {
      animatedProgress.value = withTiming(targetProgress, {
        duration: 1400,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [progress]);

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset =
      circumference - (circumference * animatedProgress.value) / 100;
    return {
      strokeDashoffset,
    };
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={Colors.light.peach100}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={Colors.light.peach500}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          strokeLinecap="round"
          animatedProps={animatedProps}
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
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
