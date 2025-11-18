import React, { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import {
    Canvas,
    Circle,
    Group,
    BlurMask,
    Skia,
} from "@shopify/react-native-skia";
import Animated, {
    useSharedValue,
    useDerivedValue,
    withRepeat,
    withTiming,
    Easing,
} from "react-native-reanimated";
import { Colors } from "@/constants/theme";

interface GlowingOrbProps {
    state: "listening" | "speaking" | "thinking" | "idle";
    metering?: number; // 0 to 1
}

export function GlowingOrb({ state, metering = 0 }: GlowingOrbProps) {
    const { width } = useWindowDimensions();
    const size = 120;
    const center = size / 2;

    // Animation values
    const pulse = useSharedValue(1);
    const rotation = useSharedValue(0);

    // Derived value for metering impact
    const meterScale = useDerivedValue(() => {
        return (metering || 0) * 0.5; // Scale up to 50% based on volume
    }, [metering]);

    useEffect(() => {
        // Base pulse
        pulse.value = withRepeat(
            withTiming(1.1, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
            -1,
            true
        );
        // Base rotation
        rotation.value = withRepeat(
            withTiming(2 * Math.PI, { duration: 8000, easing: Easing.linear }),
            -1,
            false
        );
    }, []);

    const color = useDerivedValue(() => {
        switch (state) {
            case "listening":
                return Colors.light.peach500; // Warm Orange
            case "speaking":
                return Colors.light.peach300; // Softer Peach
            case "thinking":
                return Colors.light.lavender; // Lavender for thinking
            case "idle":
            default:
                return Colors.light.peach400;
        }
    }, [state]);

    const transform = useDerivedValue(() => {
        let scale = pulse.value;

        if (state === "listening") {
            scale += meterScale.value; // React to voice
        } else if (state === "speaking") {
            scale += Math.sin(Date.now() / 200) * 0.1; // Mock speaking modulation (simplified)
        } else if (state === "thinking") {
            // Fast pulse
            scale = 1 + Math.sin(Date.now() / 100) * 0.1;
        }

        return [{ scale }];
    });

    return (
        <View style={[styles.container, { width: size, height: size }]}>
            <Canvas style={{ flex: 1 }}>
                <Group origin={{ x: center, y: center }} transform={transform}>
                    <Circle cx={center} cy={center} r={size / 3} color={color.value}>
                        <BlurMask blur={20} style="normal" />
                    </Circle>
                    <Circle cx={center} cy={center} r={size / 4} color="white" opacity={0.8}>
                        <BlurMask blur={10} style="normal" />
                    </Circle>
                </Group>
            </Canvas>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        justifyContent: "center",
    },
});
