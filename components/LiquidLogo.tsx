import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import {
    Canvas,
    Path,
    Skia,
    LinearGradient,
    vec,
    BlurMask,
} from "@shopify/react-native-skia";
import {
    useSharedValue,
    withRepeat,
    withTiming,
    useDerivedValue,
    Easing,
} from "react-native-reanimated";
import { Colors } from "@/constants/theme";

interface LiquidLogoProps {
    size?: number;
}

export function LiquidLogo({ size = 32 }: LiquidLogoProps) {
    const radius = size / 2;
    const center = size / 2;

    const morph = useSharedValue(0);

    useEffect(() => {
        morph.value = withRepeat(
            withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
            -1,
            true
        );
    }, []);

    const path = useDerivedValue(() => {
        const p = Skia.Path.Make();
        // Create a morphing blob shape
        // Simple circle that squashes and stretches slightly
        const stretch = morph.value * 0.2; // 0 to 0.2

        // Top point
        p.moveTo(center, 0 + stretch * size);

        // Right curve
        p.cubicTo(
            size - stretch * size, 0,
            size, center - stretch * size,
            size, center
        );

        // Bottom curve
        p.cubicTo(
            size, center + stretch * size,
            size - stretch * size, size,
            center, size
        );

        // Left curve
        p.cubicTo(
            0 + stretch * size, size,
            0, center + stretch * size,
            0, center
        );

        // Top-Left closing
        p.cubicTo(
            0, center - stretch * size,
            0 + stretch * size, 0,
            center, 0 + stretch * size
        );

        p.close();
        return p;
    }, [size]);

    return (
        <View style={{ width: size, height: size }}>
            <Canvas style={{ flex: 1 }}>
                <Path path={path}>
                    <LinearGradient
                        start={vec(0, 0)}
                        end={vec(size, size)}
                        colors={[Colors.light.peach400, Colors.light.peach600]}
                    />
                    <BlurMask blur={2} style="normal" />
                </Path>
            </Canvas>
        </View>
    );
}
