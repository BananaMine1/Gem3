import React, { useEffect } from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import {
    Canvas,
    Circle,
    Group,
    LinearGradient,
    vec,
    BlurMask,
    Skia,
    Shader,
    Uniforms,
} from "@shopify/react-native-skia";
import Animated, {
    useSharedValue,
    useDerivedValue,
    withRepeat,
    withTiming,
    Easing,
} from "react-native-reanimated";
import { Colors } from "@/constants/theme";

const { width, height } = Dimensions.get("window");

// Simple particle system for "Sparks"
const NUM_PARTICLES = 20;
const particles = Array.from({ length: NUM_PARTICLES }).map(() => ({
    x: Math.random() * width,
    y: height + Math.random() * 100,
    r: Math.random() * 3 + 1,
    speed: Math.random() * 2 + 0.5,
    offset: Math.random() * 100,
}));

export function CampfireBackground() {
    const time = useSharedValue(0);

    useEffect(() => {
        time.value = withRepeat(
            withTiming(1000, { duration: 60000, easing: Easing.linear }),
            -1,
            false
        );
    }, []);

    return (
        <View style={StyleSheet.absoluteFill}>
            <Canvas style={{ flex: 1 }}>
                {/* Dark Night Background */}
                <Group>
                    <LinearGradient
                        start={vec(0, 0)}
                        end={vec(0, height)}
                        colors={["#0F172A", "#1E293B", "#334155"]} // Deep Slate / Night
                    />
                    <Group>
                        <BlurMask blur={50} style="normal" />
                        {/* Warm Glow at bottom */}
                        <Circle cx={width / 2} cy={height} r={width * 0.8} color="#EA580C" opacity={0.2} />
                    </Group>
                </Group>

                {/* Floating Sparks */}
                {particles.map((p, i) => {
                    const y = useDerivedValue(() => {
                        const pos = p.y - (time.value * 20 * p.speed) % (height + 100);
                        return pos < -10 ? height + 10 : pos;
                    });

                    const x = useDerivedValue(() => {
                        return p.x + Math.sin(time.value * 0.5 + p.offset) * 20;
                    });

                    const opacity = useDerivedValue(() => {
                        // Fade in at bottom, fade out at top
                        const pos = y.value;
                        if (pos > height - 100) return (height - pos) / 100;
                        if (pos < 200) return pos / 200;
                        return 0.6;
                    });

                    return (
                        <Group key={i}>
                            <Circle cx={x} cy={y} r={p.r} color="#FDBA74" opacity={opacity}>
                                <BlurMask blur={2} style="normal" />
                            </Circle>
                        </Group>
                    );
                })}
            </Canvas>
        </View>
    );
}
