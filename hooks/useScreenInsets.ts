import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Spacing } from "@/constants/theme";

export function useScreenInsets() {
  const insets = useSafeAreaInsets();

  // Add padding to ensure content starts below dynamic island
  // Reduced by 30% from original (2xl + md)
  const topPadding = insets.top + Spacing.xl + Spacing.sm;

  return {
    paddingTop: topPadding,
    paddingBottom: Spacing.tabBarHeight + Spacing.lg + Spacing.xl,
    scrollInsetBottom: insets.bottom + 16,
  };
}
