import React, { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import {
    Canvas,
    Path,
    Skia,
    Group,
    Circle,
    BlurMask,
    LinearGradient,
    vec,
} from "@shopify/react-native-skia";
import Animated, {
    useSharedValue,
    useDerivedValue,
    withTiming,
    Easing,
    withRepeat,
} from "react-native-reanimated";
import { Colors } from "@/constants/theme";

interface SolarArcProps {
    progress: number; // 0 to 1
}

export function SolarArc({ progress }: SolarArcProps) {
    const { width } = useWindowDimensions();
    const size = width * 0.8;
    const strokeWidth = 4;
    const center = size / 2;
    const radius = size / 2 - 20;

    // Animation
    const animatedProgress = useSharedValue(0);
    const sunPulse = useSharedValue(1);

    useEffect(() => {
        animatedProgress.value = withTiming(progress, {
            duration: 1500,
            easing: Easing.out(Easing.cubic),
        });

        sunPulse.value = withRepeat(
            withTiming(1.2, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
            -1,
            true
        );
    }, [progress]);

    // Arc Path (Semi-circle from -180 to 0 degrees, roughly)
    // Let's do a 180 degree arc at the top
    const path = Skia.Path.Make();
    path.addArc(
        { x: center - radius, y: center - radius, width: radius * 2, height: radius * 2 },
        180, // Start angle (left)
        180  // Sweep angle (half circle)
    );

    const sunPosition = useDerivedValue(() => {
        // Calculate position along the arc based on progress
        // Angle goes from 180 (start) to 360 (end)
        const angleRad = (180 + 180 * animatedProgress.value) * (Math.PI / 180);
        const x = center + radius * Math.cos(angleRad);
        const y = center + radius * Math.sin(angleRad);
        return { x, y };
    });

    const sunTransform = useDerivedValue(() => {
        return [{ scale: sunPulse.value }];
    });

    return (
        <View style={[styles.container, { width: size, height: size / 2 + 40 }]}>
            <Canvas style={{ flex: 1 }}>
                {/* Background Track */}
                <Path
                    path={path}
                    color={Colors.light.glassBorder}
                    style="stroke"
                    strokeWidth={strokeWidth}
                    strokeCap="round"
                />

                {/* Progress Fill */}
                <Path
                    path={path}
                    color={Colors.light.peach500}
                    style="stroke"
                    strokeWidth={strokeWidth}
                    strokeCap="round"
                    end={animatedProgress}
                />

                {/* Progress Arc - We need to trim this path based on progress */}
                {/* For simplicity in Skia without PathMeasure complex logic, we can just draw a second arc? 
                    Actually, addArc takes start and sweep. We can animate sweep.
                */}
                {/* Dynamic Progress Path */}
                {/* Note: In a real implementation, we'd update the path itself or use PathTrim. 
                     Let's use a simple Circle for the sun for now and a static track. 
                     Drawing a partial arc reactively in Skia requires re-making the path or using path effects.
                 */}

                {/* Sun Glow */}
                <Group transform={sunTransform} origin={sunPosition}>
                    <Circle cx={sunPosition.value.x} cy={sunPosition.value.y} r={12} color={Colors.light.peach500}>
                        <BlurMask blur={10} style="normal" />
                    </Circle>
                    <Circle cx={sunPosition.value.x} cy={sunPosition.value.y} r={6} color="#FFF" />
                </Group>
            </Canvas>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignSelf: "center",
        marginBottom: -40, // Overlap with tree
        zIndex: -1, // Behind tree
    },
});
