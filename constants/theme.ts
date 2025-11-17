import { Platform } from "react-native";

export const MoodColors = {
  great: "#4CAF50", // Vibrant green - positive
  good: "#8BC34A", // Light green - good
  okay: "#FFC107", // Amber - neutral
  difficult: "#FF9800", // Orange - challenging
  struggling: "#F44336", // Red - difficult
};

export const Colors = {
  light: {
    text: "#1A1A1A",
    textSecondary: "#5C5C5C",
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
  dark: {
    text: "#1A1A1A",
    textSecondary: "#5C5C5C",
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
  inputHeight: 56,
  buttonHeight: 56,
  tabBarHeight: 72,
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
    fontSize: 56,
    fontWeight: "700" as const,
  },
  display: {
    fontSize: 44,
    fontWeight: "700" as const,
  },
  h1: {
    fontSize: 36,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    fontWeight: "600" as const,
  },
  h3: {
    fontSize: 22,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 18,
    fontWeight: "600" as const,
  },
  bodyLarge: {
    fontSize: 18,
    fontWeight: "400" as const,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    fontWeight: "500" as const,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  button: {
    fontSize: 16,
    fontWeight: "600" as const,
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
  peachPrimary: ["#FF9E6E", "#FF8552"],
  peachGlow: ["#FFD4BE", "#FF8552"],
  sunset: ["#FFE8DC", "#FFBA94", "#FF8552"],
  warmBase: ["#FFFBF7", "#FFF5EE"],
  glassShimmer: [
    "rgba(255, 255, 255, 0.9)",
    "rgba(255, 215, 190, 0.3)",
    "rgba(255, 255, 255, 0.9)",
  ],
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
