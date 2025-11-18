import { Platform } from "react-native";

export const MoodColors = {
  great: "#4CAF50", // Vibrant green - positive
  good: "#8BC34A", // Light green - good
  okay: "#FFC107", // Amber - neutral
  difficult: "#FF9800", // Orange - challenging
  struggling: "#F44336", // Red - difficult
};

export const Colors = {
  // Time of Day Palettes
  morning: {
    background: "#FFFBF7", // Warm, bright start
    text: "#2D2A26",
    accent: "#FF8552", // Energetic Peach
    secondary: "#E8D5C4",
    glass: "rgba(255, 255, 255, 0.6)",
    glassBorder: "rgba(255, 133, 82, 0.15)",
  },
  evening: {
    background: "#FDF6F0", // Softer, golden hour
    text: "#2D2A26",
    accent: "#E56B3D", // Deep Orange
    secondary: "#DCC0A8",
    glass: "rgba(255, 255, 255, 0.5)",
    glassBorder: "rgba(229, 107, 61, 0.15)",
  },
  lateNight: {
    background: "#1A1824", // Deep Indigo/Charcoal - Reducing anxiety
    text: "#EAEAEA",
    accent: "#7F7FD5", // Calming Lavender
    secondary: "#2F2C3C",
    glass: "rgba(30, 27, 46, 0.6)",
    glassBorder: "rgba(127, 127, 213, 0.15)",
  },
  // Legacy/Shared (for backward compatibility during refactor)
  light: {
    text: "#2D2A26",
    textSecondary: "#666666",
    textTertiary: "#8F8F8F",
    textDisabled: "#C4C4C4",
    textOnPeach: "#FFFFFF",
    buttonText: "#FFFFFF",
    tabIconDefault: "#8F8F8F",
    tabIconSelected: "#FFFFFF",
    link: "#FF8552",

    backgroundRoot: "#FFFBF7",
    backgroundDefault: "#FFF5EE",
    backgroundSecondary: "#FEF3E7",
    backgroundTertiary: "#F9E4D4",

    glass: "rgba(255, 255, 255, 0.7)",
    glassMedium: "rgba(255, 255, 255, 0.85)",
    glassHeavy: "rgba(255, 255, 255, 0.95)",
    glassBorder: "rgba(255, 133, 82, 0.15)",

    peach50: "#FFF5F0",
    peach100: "#FFE8DC",
    peach200: "#FFD4BE",
    peach300: "#FFBA94",
    peach400: "#FF9E6E",
    peach500: "#FF8552",
    peach600: "#E56B3D",
    peach700: "#C4552A",
    peach800: "#9E421D",
    peach900: "#7A3116",

    coral: "#FF6B6B",
    sage: "#95B8A5",
    lavender: "#C5A3D9",
    cream: "#F9E4D4",
    sand: "#E8D5C4",

    success: "#95B8A5",
    warning: "#FF9E6E",
    error: "#FF6B6B",
    info: "#C5A3D9",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
  "3xl": 64,
  inputHeight: 56,
  buttonHeight: 56,
  tabBarHeight: 80,
  // Height of tab bar (80) + Bottom Inset (approx 34) + Extra Buffer (32)
  bottomScroll: 146,
  headerHeight: 96,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 20,
  lg: 24,
  xl: 28,
  "2xl": 32,
  pill: 9999,
};

export const Typography = {
  displayLarge: {
    fontFamily: "Fraunces_700Bold",
    fontSize: 56,
  },
  display: {
    fontFamily: "Fraunces_700Bold",
    fontSize: 44,
  },
  h1: {
    fontFamily: "Fraunces_700Bold",
    fontSize: 36,
  },
  h2: {
    fontFamily: "Fraunces_600SemiBold",
    fontSize: 28,
  },
  h3: {
    fontFamily: "Fraunces_600SemiBold",
    fontSize: 22,
  },
  h4: {
    fontFamily: "Fraunces_600SemiBold",
    fontSize: 18,
  },
  bodyLarge: {
    fontFamily: "Outfit_400Regular",
    fontSize: 18,
  },
  body: {
    fontFamily: "Outfit_400Regular",
    fontSize: 16,
  },
  bodySmall: {
    fontFamily: "Outfit_400Regular",
    fontSize: 14,
  },
  caption: {
    fontFamily: "Outfit_500Medium",
    fontSize: 12,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  button: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
  },
};

export const Shadows = {
  glass: {
    shadowColor: "#FF8552",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 4,
  },
  card: {
    shadowColor: "#FF8552",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 32,
    elevation: 6,
  },
  button: {
    shadowColor: "#FF8552",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  tabBar: {
    shadowColor: "#FF8552",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 32,
    elevation: 8,
  },
};

export const Gradients = {
  peachPrimary: ["#FF9E6E", "#FF8552"] as const,
  peachGlow: ["#FFD4BE", "#FF8552"] as const,
  sunset: ["#FFE8DC", "#FFBA94", "#FF8552"] as const,
  warmBase: ["#FFFBF7", "#FFF5EE"] as const,
  glassShimmer: [
    "rgba(255, 255, 255, 0.9)",
    "rgba(255, 215, 190, 0.3)",
    "rgba(255, 255, 255, 0.9)",
  ] as const,
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
