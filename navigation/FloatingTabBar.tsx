import React, { useEffect } from "react";
import { View, Pressable, StyleSheet, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedText } from "@/components/ThemedText";
import {
  Colors,
  Spacing,
  BorderRadius,
  Shadows,
  Gradients,
} from "@/constants/theme";

type TabItem = {
  name: string;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  badge?: number;
};

const tabs: TabItem[] = [
  { name: "Home", label: "Home", icon: "home" },
  { name: "Tasks", label: "Tasks", icon: "check-square" },
  { name: "Chat", label: "Chat", icon: "message-circle" },
  { name: "Journal", label: "Journal", icon: "book-open" },
  { name: "Scripts", label: "Scripts", icon: "file-text" },
  { name: "Insights", label: "Insights", icon: "bar-chart-2" },
];

type FloatingTabBarProps = {
  state: any;
  navigation: any;
  incompleteTasks?: number;
};

export default function FloatingTabBar({
  state,
  navigation,
  incompleteTasks = 0,
}: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const activeIndex = useSharedValue(state.index);

  useEffect(() => {
    activeIndex.value = withSpring(state.index, {
      damping: 20,
      stiffness: 180,
    });
  }, [state.index]);

  const indicatorStyle = useAnimatedStyle(() => {
    const tabWidth = 100 / tabs.length;
    const translateX = interpolate(
      activeIndex.value,
      [0, tabs.length - 1],
      [0, 100 - tabWidth],
    );

    return {
      left: `${translateX}%`,
      width: `${tabWidth}%`,
    };
  });

  const handleTabPress = (index: number, route: any) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const event = navigation.emit({
      type: "tabPress",
      target: route.key,
      canPreventDefault: true,
    });

    if (!event.defaultPrevented) {
      navigation.navigate(route.name);
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          bottom: insets.bottom + Spacing.xs,
          marginHorizontal: Spacing.md,
        },
      ]}
    >
      {Platform.OS === "ios" ? (
        <BlurView intensity={60} tint="light" style={styles.blurContainer}>
          <View style={styles.tabBarInner}>
            <Animated.View style={[styles.indicator, indicatorStyle]}>
              <LinearGradient
                colors={Gradients.peachPrimary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.indicatorGradient}
              />
            </Animated.View>

            {tabs.map((tab, index) => {
              const isActive = state.index === index;
              const isCenterTab = index === 2;
              const badge = tab.name === "Tasks" ? incompleteTasks : 0;

              return (
                <Pressable
                  key={tab.name}
                  onPress={() => handleTabPress(index, state.routes[index])}
                  style={({ pressed }) => [
                    styles.tab,
                    pressed && styles.tabPressed,
                  ]}
                >
                  <View style={styles.tabContent}>
                    <View>
                      <Feather
                        name={tab.icon}
                        size={isActive ? 26 : isCenterTab ? 25 : 24}
                        color={
                          isActive
                            ? Colors.light.textOnPeach
                            : Colors.light.tabIconDefault
                        }
                      />
                      {badge > 0 && (
                        <View style={styles.badge}>
                          <ThemedText style={styles.badgeText}>
                            {badge}
                          </ThemedText>
                        </View>
                      )}
                    </View>
                    <ThemedText
                      style={[styles.label, isActive && styles.labelActive]}
                    >
                      {tab.label}
                    </ThemedText>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </BlurView>
      ) : (
        <View
          style={[
            styles.blurContainer,
            { backgroundColor: Colors.light.glass },
          ]}
        >
          <View style={styles.tabBarInner}>
            <Animated.View style={[styles.indicator, indicatorStyle]}>
              <LinearGradient
                colors={Gradients.peachPrimary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.indicatorGradient}
              />
            </Animated.View>

            {tabs.map((tab, index) => {
              const isActive = state.index === index;
              const isCenterTab = index === 2;
              const badge = tab.name === "Tasks" ? incompleteTasks : 0;

              return (
                <Pressable
                  key={tab.name}
                  onPress={() => handleTabPress(index, state.routes[index])}
                  style={({ pressed }) => [
                    styles.tab,
                    pressed && styles.tabPressed,
                  ]}
                >
                  <View style={styles.tabContent}>
                    <View>
                      <Feather
                        name={tab.icon}
                        size={isActive ? 26 : isCenterTab ? 25 : 24}
                        color={
                          isActive
                            ? Colors.light.textOnPeach
                            : Colors.light.tabIconDefault
                        }
                      />
                      {badge > 0 && (
                        <View style={styles.badge}>
                          <ThemedText style={styles.badgeText}>
                            {badge}
                          </ThemedText>
                        </View>
                      )}
                    </View>
                    <ThemedText
                      style={[styles.label, isActive && styles.labelActive]}
                    >
                      {tab.label}
                    </ThemedText>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    ...Shadows.tabBar,
  },
  blurContainer: {
    borderRadius: BorderRadius.pill,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
  },
  tabBarInner: {
    height: Spacing.tabBarHeight,
    flexDirection: "row",
    position: "relative",
  },
  indicator: {
    position: "absolute",
    height: 56,
    top: (Spacing.tabBarHeight - 56) / 2,
    borderRadius: 28,
    zIndex: 0,
    ...Shadows.button,
  },
  indicatorGradient: {
    flex: 1,
    borderRadius: 28,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  tabPressed: {
    transform: [{ scale: 0.9 }],
  },
  tabContent: {
    alignItems: "center",
    gap: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.light.tabIconDefault,
  },
  labelActive: {
    fontWeight: "700",
    color: Colors.light.textOnPeach,
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -10,
    backgroundColor: Colors.light.coral,
    borderRadius: BorderRadius.pill,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
