import { withSpring, withTiming, Easing } from "react-native-reanimated";

/**
 * Motion Configuration
 * Centralized animation settings for consistent motion design
 */

// Animation Durations (in milliseconds)
export const Duration = {
  instant: 0,
  fast: 150,
  normal: 250,
  slow: 350,
  slower: 500,
  slowest: 700,
};

// Spring Configurations
export const SpringConfig = {
  // Gentle spring for most UI elements
  gentle: {
    damping: 20,
    stiffness: 300,
    mass: 1,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
  },

  // Bouncy spring for playful interactions
  bouncy: {
    damping: 15,
    stiffness: 400,
    mass: 1,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
  },

  // Stiff spring for quick, responsive feedback
  stiff: {
    damping: 25,
    stiffness: 500,
    mass: 0.8,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
  },

  // Smooth spring with no overshoot
  smooth: {
    damping: 30,
    stiffness: 300,
    mass: 1,
    overshootClamping: true,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
  },
};

// Easing Functions
export const EasingFunctions = {
  // Standard easing for most animations
  standard: Easing.bezier(0.4, 0.0, 0.2, 1),

  // Emphasized easing for important transitions
  emphasized: Easing.bezier(0.4, 0.0, 0.6, 1),

  // Decelerate easing for entering elements
  decelerate: Easing.bezier(0.0, 0.0, 0.2, 1),

  // Accelerate easing for exiting elements
  accelerate: Easing.bezier(0.4, 0.0, 1, 1),

  // Linear easing
  linear: Easing.linear,

  // Ease in/out
  easeInOut: Easing.inOut(Easing.ease),
};

// Timing Configurations
export const TimingConfig = {
  // Standard timing for most animations
  standard: {
    duration: Duration.normal,
    easing: EasingFunctions.standard,
  },

  // Fast timing for quick feedback
  fast: {
    duration: Duration.fast,
    easing: EasingFunctions.standard,
  },

  // Slow timing for emphasis
  slow: {
    duration: Duration.slow,
    easing: EasingFunctions.emphasized,
  },

  // Enter animation
  enter: {
    duration: Duration.normal,
    easing: EasingFunctions.decelerate,
  },

  // Exit animation
  exit: {
    duration: Duration.fast,
    easing: EasingFunctions.accelerate,
  },
};

// Animation Presets
export const AnimationPresets = {
  // Button press animation
  buttonPress: () => withSpring(0.95, SpringConfig.stiff),
  buttonRelease: () => withSpring(1, SpringConfig.gentle),

  // Fade in animation
  fadeIn: () => withTiming(1, TimingConfig.enter),
  fadeOut: () => withTiming(0, TimingConfig.exit),

  // Scale in animation
  scaleIn: () => withSpring(1, SpringConfig.bouncy),
  scaleOut: () => withTiming(0, TimingConfig.exit),

  // Slide in from bottom
  slideInBottom: (distance: number) =>
    withSpring(distance, SpringConfig.gentle),
  slideOutBottom: (distance: number) => withTiming(distance, TimingConfig.exit),

  // Rotate animation
  rotate: (degrees: number) =>
    withTiming(degrees, {
      duration: Duration.normal,
      easing: EasingFunctions.standard,
    }),
};

// Micro-interaction Presets
export const MicroInteractions = {
  // Gentle pulse for notifications
  pulse: {
    scale: [1, 1.05, 1],
    duration: Duration.slower,
    easing: EasingFunctions.easeInOut,
  },

  // Shake for errors
  shake: {
    translateX: [0, -10, 10, -10, 10, 0],
    duration: Duration.slow,
    easing: EasingFunctions.linear,
  },

  // Bounce for success
  bounce: {
    translateY: [0, -10, 0],
    duration: Duration.normal,
    easing: EasingFunctions.easeInOut,
  },

  // Wiggle for attention
  wiggle: {
    rotate: [0, -5, 5, -5, 5, 0],
    duration: Duration.slow,
    easing: EasingFunctions.linear,
  },
};

// Gesture Response Configurations
export const GestureConfig = {
  // Swipe threshold
  swipeThreshold: 50,

  // Swipe velocity threshold
  swipeVelocityThreshold: 500,

  // Pan response distance
  panResponseDistance: 10,

  // Long press duration
  longPressDuration: 500,
};

// Accessibility-aware animation helper
export function getAnimationConfig(reduceMotion: boolean, defaultConfig: any) {
  if (reduceMotion) {
    // Return instant animation for reduced motion
    return {
      duration: Duration.instant,
      easing: EasingFunctions.linear,
    };
  }

  return defaultConfig;
}

// Helper to create spring animation
export function createSpringAnimation(
  toValue: number,
  config: keyof typeof SpringConfig = "gentle",
) {
  return withSpring(toValue, SpringConfig[config]);
}

// Helper to create timing animation
export function createTimingAnimation(
  toValue: number,
  config: keyof typeof TimingConfig = "standard",
) {
  return withTiming(toValue, TimingConfig[config]);
}

// Stagger delay calculator
export function getStaggerDelay(index: number, baseDelay: number = 50): number {
  return index * baseDelay;
}

// Interpolation helpers
export const InterpolationRanges = {
  // Opacity fade
  opacity: {
    input: [0, 1],
    output: [0, 1],
  },

  // Scale from 0 to 1
  scale: {
    input: [0, 1],
    output: [0, 1],
  },

  // Rotate 360 degrees
  rotate: {
    input: [0, 1],
    output: [0, 360],
  },

  // Translate Y (slide up)
  translateY: {
    input: [0, 1],
    output: [100, 0],
  },

  // Translate X (slide right)
  translateX: {
    input: [0, 1],
    output: [-100, 0],
  },
};
