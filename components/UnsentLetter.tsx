import React, { useState } from "react";
import { StyleSheet, View, TextInput, Dimensions } from "react-native";
import {
    Canvas,
    Circle,
    Skia,
} from "@shopify/react-native-skia";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    runOnJS,
    withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Colors, Typography, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";

const { width, height } = Dimensions.get("window");

interface UnsentLetterProps {
    onBurnComplete: () => void;
}

export function UnsentLetter({ onBurnComplete }: UnsentLetterProps) {
    const [text, setText] = useState("");
    const [isBurning, setIsBurning] = useState(false);

    // Animation values
    const translateY = useSharedValue(0);
    const opacity = useSharedValue(1);
    const particleProgress = useSharedValue(0);

    // Particle system logic (simplified for performance)
    const particles = Array.from({ length: 50 }).map((_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 4 + 1,
        speed: Math.random() * 2 + 1,
    }));

    const burn = () => {
        setIsBurning(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        opacity.value = withTiming(0, { duration: 1000 });
        particleProgress.value = withTiming(1, { duration: 1500 }, (finished) => {
            if (finished) {
                runOnJS(onBurnComplete)();
            }
        });
    };

    const pan = Gesture.Pan()
        .onUpdate((e) => {
            if (!isBurning) {
                translateY.value = e.translationY;
            }
        })
        .onEnd((e) => {
            if (e.translationY < -150 && !isBurning) {
                runOnJS(burn)();
            } else {
                translateY.value = withSpring(0);
            }
        });

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
        opacity: opacity.value,
    }));

    return (
        <View style={styles.container}>
            {!isBurning ? (
                <GestureDetector gesture={pan}>
                    <Animated.View style={[styles.paper, animatedStyle]}>
                        <TextInput
                            style={styles.input}
                            multiline
                            placeholder="Write what you cannot say..."
                            placeholderTextColor={Colors.light.textTertiary}
                            value={text}
                            onChangeText={setText}
                            autoFocus
                        />
                        <ThemedText style={styles.hint}>Swipe up to release</ThemedText>
                    </Animated.View>
                </GestureDetector>
            ) : (
                <Canvas style={StyleSheet.absoluteFill}>
                    {/* Particle Explosion */}
                    {particles.map((p, i) => (
                        <Circle
                            key={i}
                            cx={p.x}
                            cy={p.y - particleProgress.value * 500 * p.speed} // Fly up
                            r={p.r * (1 - particleProgress.value)} // Shrink
                            color={Colors.light.peach500}
                            opacity={1 - particleProgress.value}
                        />
                    ))}
                </Canvas>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    paper: {
        flex: 1,
        padding: Spacing.lg,
    },
    input: {
        flex: 1,
        ...Typography.bodyLarge,
        color: Colors.light.text,
        textAlignVertical: "top",
    },
    hint: {
        textAlign: "center",
        ...Typography.caption,
        color: Colors.light.textTertiary,
        marginTop: Spacing.md,
    },
});
