import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Dimensions,
  Pressable,
  Platform,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  FadeIn,
  FadeOut,
  runOnJS,
  withTiming,
  useDerivedValue,
  cancelAnimation,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { ThemedText } from "@/components/ThemedText";
import { PrimaryButton } from "@/components/PrimaryButton";
import { GlassCard } from "@/components/GlassCard";
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Gradients,
} from "@/constants/theme";
import { storage } from "@/utils/storage";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const FOCUS_AREAS = [
  { id: "coparenting", label: "Co-Parenting", icon: "👨‍👩‍👧‍👦" },
  { id: "boundaries", label: "Setting Boundaries", icon: "🛡️" },
  { id: "selfcare", label: "Self-Care", icon: "💆‍♀️" },
  { id: "emotional", label: "Emotional Healing", icon: "❤️‍🩹" },
  { id: "legal", label: "Legal Process", icon: "⚖️" },
  { id: "financial", label: "Financial Planning", icon: "💰" },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({
  onComplete,
}: OnboardingScreenProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedFocusAreas, setSelectedFocusAreas] = useState<string[]>([]);
  const insets = useSafeAreaInsets();

  const handleNext = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    if (Platform.OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    await storage.saveOnboardingComplete(true);
    await storage.saveFocusAreas(selectedFocusAreas);
    onComplete();
  };

  const toggleFocusArea = (id: string) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setSelectedFocusAreas((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    );
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <Animated.View
            entering={FadeIn.duration(400)}
            exiting={FadeOut.duration(200)}
            style={styles.stepContainer}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.heroSection}>
                <ThemedText style={styles.heroEmoji}>🌊</ThemedText>
                <ThemedText style={styles.heroTitle}>
                  Welcome to{"\n"}Anchor
                </ThemedText>
                <ThemedText style={styles.heroSubtitle}>
                  Your compassionate companion for{"\n"}navigating life's
                  transitions
                </ThemedText>
              </View>

              <View style={styles.featuresSection}>
                {[
                  {
                    icon: "📊",
                    title: "Track Progress",
                    desc: "Monitor your healing journey",
                  },
                  {
                    icon: "📝",
                    title: "Journal & Reflect",
                    desc: "Process your emotions",
                  },
                  {
                    icon: "💬",
                    title: "AI Support",
                    desc: "Get guidance anytime",
                  },
                ].map((feature, index) => (
                  <GlassCard key={index} style={styles.featureRow}>
                    <View style={styles.featureIconContainer}>
                      <ThemedText style={styles.featureEmoji}>
                        {feature.icon}
                      </ThemedText>
                    </View>
                    <View style={styles.featureContent}>
                      <ThemedText style={styles.featureTitle}>
                        {feature.title}
                      </ThemedText>
                      <ThemedText style={styles.featureDesc}>
                        {feature.desc}
                      </ThemedText>
                    </View>
                  </GlassCard>
                ))}
              </View>
            </ScrollView>
          </Animated.View>
        );

      case 1:
        return (
          <Animated.View
            entering={FadeIn.duration(400)}
            exiting={FadeOut.duration(200)}
            style={styles.stepContainer}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.heroSection}>
                <ThemedText style={styles.heroEmoji}>🎯</ThemedText>
                <ThemedText style={styles.heroTitle}>
                  Your Healing{"\n"}Journey
                </ThemedText>
                <ThemedText style={styles.heroSubtitle}>
                  Healing isn't linear.{"\n"}Move at your own pace.
                </ThemedText>
              </View>

              <View style={styles.trackingSection}>
                <ThemedText style={styles.sectionLabel}>
                  WE'LL HELP YOU TRACK
                </ThemedText>
                {[
                  "Days since last contact",
                  "Daily check-in streaks",
                  "Emotional patterns",
                  "Milestones achieved",
                ].map((item, index) => (
                  <View key={index} style={styles.trackingItem}>
                    <View style={styles.trackingDot} />
                    <ThemedText style={styles.trackingText}>{item}</ThemedText>
                  </View>
                ))}
              </View>

              <View style={styles.reminderBox}>
                <ThemedText style={styles.reminderText}>
                  Every step forward, no matter how small, is progress worth
                  celebrating
                </ThemedText>
              </View>
            </ScrollView>
          </Animated.View>
        );

      case 2:
        return (
          <Animated.View
            entering={FadeIn.duration(400)}
            exiting={FadeOut.duration(200)}
            style={styles.stepContainer}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.heroSection}>
                <ThemedText style={styles.heroEmoji}>🌱</ThemedText>
                <ThemedText style={styles.heroTitle}>
                  Choose Your{"\n"}Focus
                </ThemedText>
                <ThemedText style={styles.heroSubtitle}>
                  Select areas where you'd like support
                </ThemedText>
              </View>

              <View style={styles.focusSection}>
                {FOCUS_AREAS.map((area) => {
                  const isSelected = selectedFocusAreas.includes(area.id);
                  return (
                    <Pressable
                      key={area.id}
                      onPress={() => toggleFocusArea(area.id)}
                    >
                      <GlassCard
                        style={[
                          styles.focusCard,
                          isSelected && styles.focusCardSelected,
                        ] as any}
                      >
                        <ThemedText style={styles.focusCardIcon}>
                          {area.icon}
                        </ThemedText>
                        <ThemedText
                          style={[
                            styles.focusCardLabel,
                            isSelected && styles.focusCardLabelSelected,
                          ]}
                        >
                          {area.label}
                        </ThemedText>
                        {isSelected && (
                          <View style={styles.checkmark}>
                            <ThemedText style={styles.checkmarkText}>
                              ✓
                            </ThemedText>
                          </View>
                        )}
                      </GlassCard>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </Animated.View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[...Gradients.warmBase]}
        style={StyleSheet.absoluteFill}
      />

      <View
        style={[styles.content, { paddingTop: (insets.top || 0) + Spacing.xl }]}
      >
        {renderStep()}
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: (insets.bottom || 0) + Spacing.lg },
        ]}
      >
        <View style={styles.pagination}>
          {[0, 1, 2].map((index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                currentStep === index && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>

        <View style={styles.buttonRow}>
          {currentStep > 0 && (
            <Pressable onPress={handleBack} style={styles.backButton}>
              <ThemedText style={styles.backButtonText}>Back</ThemedText>
            </Pressable>
          )}
          {currentStep === 2 ? (
            <HoldToCommitButton onComplete={handleComplete} />
          ) : (
            <PrimaryButton
              title="Continue"
              onPress={handleNext}
              style={
                currentStep === 0 ? styles.nextButtonFull : styles.nextButton
              }
            />
          )}
        </View>
      </View>
    </View>
  );
}

function HoldToCommitButton({ onComplete }: { onComplete: () => void }) {
  const progress = useSharedValue(0);
  const scale = useSharedValue(1);
  const [isHolding, setIsHolding] = useState(false);

  const longPress = Gesture.LongPress()
    .minDuration(2000)
    .onBegin(() => {
      runOnJS(setIsHolding)(true);
      progress.value = withTiming(1, { duration: 2000 }, (finished) => {
        if (finished) {
          runOnJS(onComplete)();
        }
      });
      scale.value = withSpring(0.95);
    })
    .onFinalize(() => {
      runOnJS(setIsHolding)(false);
      if (progress.value < 1) {
        progress.value = withTiming(0);
        scale.value = withSpring(1);
        cancelAnimation(progress);
      }
    });

  useDerivedValue(() => {
    if (progress.value > 0 && progress.value < 1 && Platform.OS === 'ios') {
      // Haptic feedback logic would go here, but we need to be careful not to span the bridge too often
      // For now, we rely on the start/end haptics or a simpler interval in JS if needed
    }
  });

  // Simple JS interval for haptics while holding
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isHolding) {
      interval = setInterval(() => {
        if (Platform.OS === 'ios') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isHolding]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <GestureDetector gesture={longPress}>
      <Animated.View style={[styles.holdButton, animatedStyle]}>
        <View style={styles.holdButtonBackground} />
        <Animated.View style={[styles.holdButtonProgress, progressStyle]} />
        <ThemedText style={styles.holdButtonText}>
          {isHolding ? "Hold to Commit..." : "Press & Hold to Commit"}
        </ThemedText>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  stepContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing["2xl"],
  },
  heroSection: {
    alignItems: "center",
    paddingTop: Spacing["2xl"],
    paddingBottom: Spacing.xl,
  },
  heroEmoji: {
    fontSize: 80,
    marginBottom: Spacing.lg,
  },
  heroTitle: {
    ...Typography.displayLarge,
    fontSize: 48,
    color: Colors.light.text,
    textAlign: "center",
    lineHeight: 56,
    marginBottom: Spacing.md,
  },
  heroSubtitle: {
    ...Typography.bodyLarge,
    fontSize: 18,
    color: Colors.light.textSecondary,
    textAlign: "center",
    lineHeight: 26,
  },
  featuresSection: {
    gap: Spacing.lg,
    marginTop: Spacing["2xl"],
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
    padding: Spacing.lg,
  },
  featureIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.peach50,
    alignItems: "center",
    justifyContent: "center",
  },
  featureEmoji: {
    fontSize: 28,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    ...Typography.h4,
    color: Colors.light.text,
    marginBottom: Spacing.xs,
  },
  featureDesc: {
    ...Typography.body,
    fontSize: 15,
    color: Colors.light.textSecondary,
  },
  trackingSection: {
    marginTop: Spacing["2xl"],
    gap: Spacing.md,
  },
  sectionLabel: {
    ...Typography.caption,
    color: Colors.light.peach500,
    marginBottom: Spacing.sm,
  },
  trackingItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  trackingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.light.peach500,
  },
  trackingText: {
    ...Typography.bodyLarge,
    color: Colors.light.text,
  },
  reminderBox: {
    marginTop: Spacing.xl,
    padding: Spacing.xl,
    backgroundColor: Colors.light.peach50,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.light.peach200,
  },
  reminderText: {
    ...Typography.body,
    fontSize: 16,
    color: Colors.light.text,
    textAlign: "center",
    lineHeight: 24,
  },
  focusSection: {
    marginTop: Spacing["2xl"],
    gap: Spacing.md,
  },
  focusCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  focusCardSelected: {
    borderColor: Colors.light.peach500,
    backgroundColor: Colors.light.peach50,
  },
  focusCardIcon: {
    fontSize: 32,
  },
  focusCardLabel: {
    ...Typography.h4,
    fontSize: 16,
    color: Colors.light.textSecondary,
    flex: 1,
  },
  focusCardLabelSelected: {
    color: Colors.light.text,
    fontWeight: "600",
  },
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.light.peach500,
    alignItems: "center",
    justifyContent: "center",
  },
  checkmarkText: {
    color: Colors.light.textOnPeach,
    fontSize: 16,
    fontWeight: "700",
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    gap: Spacing.lg,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.light.glassBorder,
  },
  paginationDotActive: {
    backgroundColor: Colors.light.peach500,
    width: 32,
  },
  buttonRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  backButton: {
    height: Spacing.buttonHeight,
    paddingHorizontal: Spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.light.glass,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
  },
  backButtonText: {
    ...Typography.button,
    color: Colors.light.text,
  },
  nextButton: {
    flex: 1,
    marginTop: 0,
  },
  nextButtonFull: {
    flex: 1,
  },
  holdButton: {
    flex: 1,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.pill,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.light.glass,
    borderWidth: 1.5,
    borderColor: Colors.light.peach500,
  },
  holdButtonBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
  },
  holdButtonProgress: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.light.peach500,
  },
  holdButtonText: {
    ...Typography.button,
    color: Colors.light.text, // Will need to switch color based on progress if we want contrast, but simple for now
    zIndex: 1,
  },
});
