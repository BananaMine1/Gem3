import React, { useState } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { PrimaryButton } from "@/components/PrimaryButton";
import { GlassCard } from "@/components/GlassCard";
import {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Gradients,
  Shadows,
} from "@/constants/theme";

interface PaywallScreenProps {
  onClose: () => void;
  onSubscribe: (plan: "monthly" | "annual" | "lifetime") => void;
}

const FEATURES = [
  {
    icon: "message-circle",
    title: "Unlimited AI Companion",
    description: "24/7 support whenever you need it",
  },
  {
    icon: "file-text",
    title: "100+ Healing Scripts",
    description: "Boundaries, affirmations, and more",
  },
  {
    icon: "headphones",
    title: "Guided Meditations",
    description: "Sleep stories and calming exercises",
  },
  {
    icon: "trending-up",
    title: "Advanced Insights",
    description: "Track patterns and celebrate progress",
  },
  {
    icon: "calendar",
    title: "Personalized Daily Plans",
    description: "Tailored to your healing journey",
  },
  {
    icon: "shield",
    title: "Ad-Free Experience",
    description: "Focus on your healing, distraction-free",
  },
];

const TESTIMONIALS = [
  {
    text: "Anchor helped me navigate the hardest time of my life. The AI companion feels like having a therapist in my pocket.",
    author: "Sarah M.",
    days: "90 days no-contact",
  },
  {
    text: "The scripts gave me the words I couldn't find. I finally feel confident setting boundaries.",
    author: "Michael T.",
    days: "45 days no-contact",
  },
  {
    text: "I've tried other apps, but Anchor actually understands what I'm going through. Worth every penny.",
    author: "Jessica L.",
    days: "120 days no-contact",
  },
];

export default function PaywallScreen({
  onClose,
  onSubscribe,
}: PaywallScreenProps) {
  const [selectedPlan, setSelectedPlan] = useState<
    "monthly" | "annual" | "lifetime"
  >("annual");
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const insets = useSafeAreaInsets();

  const handleSelectPlan = (plan: "monthly" | "annual" | "lifetime") => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedPlan(plan);
  };

  const handleSubscribe = () => {
    if (Platform.OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onSubscribe(selectedPlan);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Gradients.warmBase as [string, string, ...string[]]}
        style={StyleSheet.absoluteFill}
      />

      <Pressable
        onPress={onClose}
        style={[styles.closeButton, { top: insets.top + Spacing.md }]}
      >
        <Feather name="x" size={24} color={Colors.light.text} />
      </Pressable>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + Spacing["2xl"] + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.hero}>
          <ThemedText style={styles.heroEmoji}>🌊</ThemedText>
          <ThemedText style={styles.heroTitle}>
            Transform Your{"\n"}Healing Journey
          </ThemedText>
          <ThemedText style={styles.heroSubtitle}>
            Join 50,000+ people finding peace after separation
          </ThemedText>
        </View>

        {/* Social Proof */}
        <View style={styles.socialProof}>
          <View style={styles.ratingContainer}>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Feather
                  key={star}
                  name="star"
                  size={16}
                  color={Colors.light.peach500}
                  fill={Colors.light.peach500}
                />
              ))}
            </View>
            <ThemedText style={styles.ratingText}>
              4.9 • 12,000+ ratings
            </ThemedText>
          </View>
        </View>

        {/* Testimonial Carousel */}
        <GlassCard style={styles.testimonialCard}>
          <ThemedText style={styles.testimonialText}>
            "{TESTIMONIALS[testimonialIndex].text}"
          </ThemedText>
          <View style={styles.testimonialFooter}>
            <ThemedText style={styles.testimonialAuthor}>
              {TESTIMONIALS[testimonialIndex].author}
            </ThemedText>
            <View style={styles.testimonialBadge}>
              <ThemedText style={styles.testimonialDays}>
                {TESTIMONIALS[testimonialIndex].days}
              </ThemedText>
            </View>
          </View>
          <View style={styles.testimonialDots}>
            {TESTIMONIALS.map((_, index) => (
              <Pressable
                key={index}
                onPress={() => setTestimonialIndex(index)}
                style={[
                  styles.dot,
                  testimonialIndex === index && styles.dotActive,
                ]}
              />
            ))}
          </View>
        </GlassCard>

        {/* Features List */}
        <View style={styles.featuresSection}>
          <ThemedText style={styles.sectionTitle}>
            Everything You Need to Heal
          </ThemedText>
          {FEATURES.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <View style={styles.featureIconContainer}>
                <Feather
                  name={feature.icon as any}
                  size={20}
                  color={Colors.light.peach500}
                />
              </View>
              <View style={styles.featureContent}>
                <ThemedText style={styles.featureTitle}>
                  {feature.title}
                </ThemedText>
                <ThemedText style={styles.featureDescription}>
                  {feature.description}
                </ThemedText>
              </View>
              <Feather name="check" size={20} color={Colors.light.peach500} />
            </View>
          ))}
        </View>

        {/* Pricing Cards */}
        <View style={styles.pricingSection}>
          <ThemedText style={styles.sectionTitle}>Choose Your Plan</ThemedText>

          {/* Annual Plan - BEST VALUE */}
          <Pressable
            onPress={() => handleSelectPlan("annual")}
            style={[
              styles.pricingCard,
              selectedPlan === "annual" && styles.pricingCardSelected,
            ]}
          >
            <View style={styles.bestValueBadge}>
              <ThemedText style={styles.bestValueText}>BEST VALUE</ThemedText>
            </View>
            <View style={styles.pricingHeader}>
              <View>
                <ThemedText style={styles.planName}>Annual</ThemedText>
                <ThemedText style={styles.planSavings}>Save 48%</ThemedText>
              </View>
              <View style={styles.pricingRight}>
                <ThemedText style={styles.planPrice}>$79.99</ThemedText>
                <ThemedText style={styles.planPeriod}>/year</ThemedText>
              </View>
            </View>
            <ThemedText style={styles.planEquivalent}>
              Just $6.67/month
            </ThemedText>
            {selectedPlan === "annual" && (
              <View style={styles.selectedIndicator}>
                <Feather
                  name="check-circle"
                  size={24}
                  color={Colors.light.peach500}
                />
              </View>
            )}
          </Pressable>

          {/* Monthly Plan */}
          <Pressable
            onPress={() => handleSelectPlan("monthly")}
            style={[
              styles.pricingCard,
              selectedPlan === "monthly" && styles.pricingCardSelected,
            ]}
          >
            <View style={styles.pricingHeader}>
              <View>
                <ThemedText style={styles.planName}>Monthly</ThemedText>
                <ThemedText style={styles.planFlexibility}>
                  Cancel anytime
                </ThemedText>
              </View>
              <View style={styles.pricingRight}>
                <ThemedText style={styles.planPrice}>$12.99</ThemedText>
                <ThemedText style={styles.planPeriod}>/month</ThemedText>
              </View>
            </View>
            {selectedPlan === "monthly" && (
              <View style={styles.selectedIndicator}>
                <Feather
                  name="check-circle"
                  size={24}
                  color={Colors.light.peach500}
                />
              </View>
            )}
          </Pressable>

          {/* Lifetime Plan */}
          <Pressable
            onPress={() => handleSelectPlan("lifetime")}
            style={[
              styles.pricingCard,
              selectedPlan === "lifetime" && styles.pricingCardSelected,
            ]}
          >
            <View style={styles.limitedBadge}>
              <ThemedText style={styles.limitedText}>LIMITED TIME</ThemedText>
            </View>
            <View style={styles.pricingHeader}>
              <View>
                <ThemedText style={styles.planName}>Lifetime</ThemedText>
                <ThemedText style={styles.planFlexibility}>
                  One-time payment
                </ThemedText>
              </View>
              <View style={styles.pricingRight}>
                <ThemedText style={styles.planPrice}>$199.99</ThemedText>
                <ThemedText style={styles.planPeriod}>forever</ThemedText>
              </View>
            </View>
            <ThemedText style={styles.planEquivalent}>
              All future features included
            </ThemedText>
            {selectedPlan === "lifetime" && (
              <View style={styles.selectedIndicator}>
                <Feather
                  name="check-circle"
                  size={24}
                  color={Colors.light.peach500}
                />
              </View>
            )}
          </Pressable>
        </View>

        {/* Trust Signals */}
        <View style={styles.trustSignals}>
          <View style={styles.trustItem}>
            <Feather name="check" size={16} color={Colors.light.peach500} />
            <ThemedText style={styles.trustText}>7-day free trial</ThemedText>
          </View>
          <View style={styles.trustItem}>
            <Feather name="check" size={16} color={Colors.light.peach500} />
            <ThemedText style={styles.trustText}>Cancel anytime</ThemedText>
          </View>
          <View style={styles.trustItem}>
            <Feather name="check" size={16} color={Colors.light.peach500} />
            <ThemedText style={styles.trustText}>
              No credit card required for trial
            </ThemedText>
          </View>
        </View>

        {/* CTA Button */}
        <PrimaryButton
          title="Start My Free Trial"
          onPress={handleSubscribe}
          style={styles.ctaButton}
        />

        {/* Fine Print */}
        <View style={styles.finePrint}>
          <ThemedText style={styles.finePrintText}>
            Free for 7 days, then{" "}
            {selectedPlan === "monthly"
              ? "$12.99/month"
              : selectedPlan === "annual"
                ? "$79.99/year"
                : "$199.99 one-time"}
            . Cancel anytime in settings. By continuing, you agree to our Terms
            of Service and Privacy Policy.
          </ThemedText>
          <Pressable style={styles.restoreButton}>
            <ThemedText style={styles.restoreText}>
              Restore Purchases
            </ThemedText>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  closeButton: {
    position: "absolute",
    right: Spacing.lg,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.glass,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.glass,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing["2xl"] * 2,
  },
  hero: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  heroEmoji: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  heroTitle: {
    ...Typography.displayLarge,
    fontSize: 40,
    color: Colors.light.text,
    textAlign: "center",
    lineHeight: 48,
    marginBottom: Spacing.sm,
  },
  heroSubtitle: {
    ...Typography.bodyLarge,
    fontSize: 17,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  socialProof: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  stars: {
    flexDirection: "row",
    gap: 2,
  },
  ratingText: {
    ...Typography.body,
    color: Colors.light.text,
    fontWeight: "600",
  },
  testimonialCard: {
    marginBottom: Spacing.xl,
    padding: Spacing.xl,
  },
  testimonialText: {
    ...Typography.bodyLarge,
    fontSize: 16,
    color: Colors.light.text,
    lineHeight: 24,
    fontStyle: "italic",
    marginBottom: Spacing.md,
  },
  testimonialFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  testimonialAuthor: {
    ...Typography.body,
    color: Colors.light.text,
    fontWeight: "600",
  },
  testimonialBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.light.peach50,
    borderRadius: BorderRadius.sm,
  },
  testimonialDays: {
    ...Typography.caption,
    color: Colors.light.peach500,
    fontWeight: "600",
  },
  testimonialDots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.light.glassBorder,
  },
  dotActive: {
    backgroundColor: Colors.light.peach500,
    width: 20,
  },
  featuresSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h2,
    color: Colors.light.text,
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.glassBorder,
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.peach50,
    alignItems: "center",
    justifyContent: "center",
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    ...Typography.h4,
    fontSize: 16,
    color: Colors.light.text,
    marginBottom: 2,
  },
  featureDescription: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
  },
  pricingSection: {
    marginBottom: Spacing.xl,
  },
  pricingCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.light.glass,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    borderColor: Colors.light.glassBorder,
    marginBottom: Spacing.md,
    position: "relative",
  },
  pricingCardSelected: {
    borderColor: Colors.light.peach500,
    backgroundColor: Colors.light.peach50,
  },
  bestValueBadge: {
    position: "absolute",
    top: -12,
    right: Spacing.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.light.peach500,
    borderRadius: BorderRadius.pill,
  },
  bestValueText: {
    ...Typography.caption,
    color: Colors.light.textOnPeach,
    fontWeight: "700",
  },
  limitedBadge: {
    position: "absolute",
    top: -12,
    right: Spacing.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.light.peach700,
    borderRadius: BorderRadius.pill,
  },
  limitedText: {
    ...Typography.caption,
    color: Colors.light.textOnPeach,
    fontWeight: "700",
  },
  pricingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.xs,
  },
  planName: {
    ...Typography.h3,
    color: Colors.light.text,
    marginBottom: 2,
  },
  planSavings: {
    ...Typography.bodySmall,
    color: Colors.light.peach500,
    fontWeight: "600",
  },
  planFlexibility: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
  },
  pricingRight: {
    alignItems: "flex-end",
  },
  planPrice: {
    ...Typography.h2,
    fontSize: 32,
    color: Colors.light.text,
  },
  planPeriod: {
    ...Typography.body,
    color: Colors.light.textSecondary,
  },
  planEquivalent: {
    ...Typography.body,
    color: Colors.light.textSecondary,
  },
  selectedIndicator: {
    position: "absolute",
    top: Spacing.lg,
    right: Spacing.lg,
  },
  trustSignals: {
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    justifyContent: "center",
  },
  trustText: {
    ...Typography.body,
    color: Colors.light.text,
  },
  ctaButton: {
    marginBottom: Spacing.xl,
  },
  finePrint: {
    alignItems: "center",
    gap: Spacing.md,
  },
  finePrintText: {
    ...Typography.caption,
    color: Colors.light.textTertiary,
    textAlign: "center",
    lineHeight: 18,
  },
  restoreButton: {
    paddingVertical: Spacing.sm,
  },
  restoreText: {
    ...Typography.body,
    color: Colors.light.peach500,
    textDecoration: "underline",
  },
});
