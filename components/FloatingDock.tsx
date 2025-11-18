import React, { useState } from "react";
import { StyleSheet, View, Pressable, Dimensions, Platform, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    runOnJS,
    interpolate,
    Extrapolation,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useNavigation } from "@react-navigation/native";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const DOCK_WIDTH_IDLE = 120;
const DOCK_WIDTH_ACTIVE = SCREEN_WIDTH - Spacing.xl * 2;
const DOCK_HEIGHT = 64;

export function FloatingDock() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const scaleHome = useSharedValue(1);
    const scaleJournal = useSharedValue(1);
    const scaleChat = useSharedValue(1);
    const scaleSettings = useSharedValue(1);

    const handlePressIn = (scale: Animated.SharedValue<number>) => {
        scale.value = withSpring(1.2, { damping: 10, stiffness: 200 });
        if (Platform.OS === "ios") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    };

    const handlePressOut = (scale: Animated.SharedValue<number>) => {
        scale.value = withSpring(1, { damping: 15, stiffness: 150 });
    };

    const animatedHomeStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleHome.value }] }));
    const animatedJournalStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleJournal.value }] }));
    const animatedChatStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleChat.value }] }));
    const animatedSettingsStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleSettings.value }] }));

    const handleNavigate = (route: string) => {
        // We are in the RootNavigator context here, so we need to navigate to the MainTabs screen first
        // and then to the specific tab.
        navigation.navigate("MainTabs", { screen: route });
    };

    return (
        <View style={[styles.container, { bottom: insets.bottom + Spacing.md }]}>
            <View style={styles.dock}>
                <BlurView intensity={80} tint="light" style={styles.blur}>
                    <View style={styles.iconRow}>
                        <Pressable
                            onPressIn={() => handlePressIn(scaleHome)}
                            onPressOut={() => handlePressOut(scaleHome)}
                            onPress={() => handleNavigate("Home")}
                            style={styles.iconContainer}
                        >
                            <Animated.View style={animatedHomeStyle}>
                                <Feather name="home" size={24} color={Colors.light.text} />
                            </Animated.View>
                        </Pressable>

                        <Pressable
                            onPressIn={() => handlePressIn(scaleJournal)}
                            onPressOut={() => handlePressOut(scaleJournal)}
                            onPress={() => handleNavigate("Journal")}
                            style={styles.iconContainer}
                        >
                            <Animated.View style={animatedJournalStyle}>
                                <Feather name="book" size={24} color={Colors.light.text} />
                            </Animated.View>
                        </Pressable>

                        <Pressable
                            onPressIn={() => handlePressIn(scaleChat)}
                            onPressOut={() => handlePressOut(scaleChat)}
                            onPress={() => handleNavigate("Chat")}
                            style={styles.iconContainer}
                        >
                            <Animated.View style={animatedChatStyle}>
                                <Feather name="message-circle" size={24} color={Colors.light.text} />
                            </Animated.View>
                        </Pressable>

                        <Pressable
                            onPressIn={() => handlePressIn(scaleSettings)}
                            onPressOut={() => handlePressOut(scaleSettings)}
                            onPress={() => handleNavigate("Settings")}
                            style={styles.iconContainer}
                        >
                            <Animated.View style={animatedSettingsStyle}>
                                <Feather name="settings" size={24} color={Colors.light.text} />
                            </Animated.View>
                        </Pressable>
                    </View>
                </BlurView>
            </View>
        </View>
    );
}



const styles = StyleSheet.create({
    container: {
        position: "absolute",
        alignSelf: "center",
        zIndex: 1000,
        ...Shadows.glass,
    },
    dock: {
        borderRadius: BorderRadius.pill,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: Colors.light.glassBorder,
        width: 280, // Fixed width for Crystal Dock
        height: 64,
    },
    blur: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    iconRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-evenly",
        width: "100%",
        paddingHorizontal: Spacing.sm,
    },
    iconContainer: {
        width: 48,
        height: 48,
        justifyContent: "center",
        alignItems: "center",
    },
});
