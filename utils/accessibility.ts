import { AccessibilityInfo, Platform } from "react-native";

/**
 * Accessibility Utilities
 * Helpers for improving app accessibility
 */

/**
 * Check if screen reader is enabled
 */
export async function isScreenReaderEnabled(): Promise<boolean> {
  try {
    return await AccessibilityInfo.isScreenReaderEnabled();
  } catch (error) {
    console.error("Failed to check screen reader status:", error);
    return false;
  }
}

/**
 * Check if reduce motion is enabled
 */
export async function isReduceMotionEnabled(): Promise<boolean> {
  try {
    return await AccessibilityInfo.isReduceMotionEnabled();
  } catch (error) {
    console.error("Failed to check reduce motion status:", error);
    return false;
  }
}

/**
 * Announce message to screen reader
 */
export function announceForAccessibility(message: string) {
  AccessibilityInfo.announceForAccessibility(message);
}

/**
 * Get accessible label for mood
 */
export function getMoodAccessibilityLabel(
  mood: "great" | "good" | "okay" | "difficult" | "struggling",
): string {
  const labels = {
    great: "Feeling great",
    good: "Feeling good",
    okay: "Feeling okay",
    difficult: "Having a difficult day",
    struggling: "Struggling today",
  };

  return labels[mood];
}

/**
 * Get accessible label for progress ring
 */
export function getProgressRingAccessibilityLabel(
  progress: number,
  mode: "percentage" | "days" = "percentage",
): string {
  if (mode === "days") {
    return `${Math.round(progress)} days of no contact`;
  }

  return `${Math.round(progress)} percent complete`;
}

/**
 * Get accessible label for task
 */
export function getTaskAccessibilityLabel(
  title: string,
  completed: boolean,
  description?: string,
): string {
  const status = completed ? "completed" : "not completed";
  const desc = description ? `, ${description}` : "";
  return `${title}, ${status}${desc}`;
}

/**
 * Get accessible label for date
 */
export function getDateAccessibilityLabel(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };

  return date.toLocaleDateString("en-US", options);
}

/**
 * Get accessible hint for interactive elements
 */
export function getAccessibilityHint(action: string): string {
  return `Double tap to ${action}`;
}

/**
 * Check color contrast ratio (WCAG AA requires 4.5:1 for normal text)
 */
export function checkColorContrast(
  foreground: string,
  background: string,
): {
  ratio: number;
  passesAA: boolean;
  passesAAA: boolean;
} {
  const getLuminance = (hex: string): number => {
    // Remove # if present
    hex = hex.replace("#", "");

    // Convert to RGB
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;

    // Calculate relative luminance
    const [rs, gs, bs] = [r, g, b].map((c) => {
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);

  const ratio = l1 > l2 ? (l1 + 0.05) / (l2 + 0.05) : (l2 + 0.05) / (l1 + 0.05);

  return {
    ratio: Math.round(ratio * 100) / 100,
    passesAA: ratio >= 4.5,
    passesAAA: ratio >= 7,
  };
}

/**
 * Get minimum touch target size (44x44 on iOS, 48x48 on Android)
 */
export function getMinimumTouchTarget(): { width: number; height: number } {
  return Platform.OS === "ios"
    ? { width: 44, height: 44 }
    : { width: 48, height: 48 };
}

/**
 * Get accessible role for component
 */
export type AccessibleRole =
  | "button"
  | "link"
  | "search"
  | "image"
  | "text"
  | "adjustable"
  | "header"
  | "summary"
  | "none";

export function getAccessibleRole(
  componentType: "button" | "link" | "input" | "image" | "text" | "slider",
): AccessibleRole {
  const roleMap: Record<string, AccessibleRole> = {
    button: "button",
    link: "link",
    input: "search",
    image: "image",
    text: "text",
    slider: "adjustable",
  };

  return roleMap[componentType] || "none";
}

/**
 * Format number for screen readers
 */
export function formatNumberForAccessibility(
  num: number,
  unit?: string,
): string {
  const formatted = num.toLocaleString("en-US");
  return unit ? `${formatted} ${unit}` : formatted;
}

/**
 * Get accessible state description
 */
export function getAccessibleState(state: {
  disabled?: boolean;
  selected?: boolean;
  checked?: boolean;
  busy?: boolean;
  expanded?: boolean;
}): string {
  const states: string[] = [];

  if (state.disabled) states.push("disabled");
  if (state.selected) states.push("selected");
  if (state.checked) states.push("checked");
  if (state.busy) states.push("loading");
  if (state.expanded !== undefined) {
    states.push(state.expanded ? "expanded" : "collapsed");
  }

  return states.length > 0 ? states.join(", ") : "";
}

/**
 * Simplify text for screen readers (remove emojis, special characters)
 */
export function simplifyTextForScreenReader(text: string): string {
  return (
    text
      // Remove emojis
      .replace(
        /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu,
        "",
      )
      // Replace multiple spaces with single space
      .replace(/\s+/g, " ")
      .trim()
  );
}
