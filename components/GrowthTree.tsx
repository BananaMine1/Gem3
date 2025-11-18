import React, { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import {
    Canvas,
    Path,
    Skia,
    Group,
    Circle,
} from "@shopify/react-native-skia";
import Animated, {
    useSharedValue,
    useDerivedValue,
    withTiming,
    withSpring,
    withRepeat,
    withSequence,
    Easing,
} from "react-native-reanimated";
import { Colors } from "@/constants/theme";

interface GrowthTreeProps {
    streak: number;
}

export function GrowthTree({ streak }: GrowthTreeProps) {
    const { width, height } = useWindowDimensions();
    const centerX = width / 2;
    const centerY = height * 0.7;

    // Animation values
    const growth = useSharedValue(0);
    const sway = useSharedValue(0);

    useEffect(() => {
        // Initial growth animation
        growth.value = withTiming(1, { duration: 2000, easing: Easing.out(Easing.cubic) });

        // Sway animation (wind)
        sway.value = withRepeat(
            withSequence(
                withTiming(0.05, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
                withTiming(-0.05, { duration: 3000, easing: Easing.inOut(Easing.sin) })
            ),
            -1,
            true
        );
    }, []);

    // Procedural Tree Generation (Simplified for now)
    // Level 0: Seed (0 days)
    // Level 1: Sprout (1-3 days)
    // Level 2: Sapling (4-14 days)
    // Level 3: Tree (15+ days)

    const getTreePath = () => {
        const path = Skia.Path.Make();
        path.moveTo(centerX, centerY);

        if (streak === 0) {
            // Seed
            return null;
        } else if (streak < 4) {
            // Sprout
            path.quadTo(centerX, centerY - 50, centerX + 20, centerY - 80);
            path.moveTo(centerX, centerY - 50);
            path.quadTo(centerX, centerY - 60, centerX - 20, centerY - 70);
        } else {
            // Sapling/Tree (Basic fractal-ish structure)
            // Trunk
            path.lineTo(centerX, centerY - 100);

            // Branches
            path.moveTo(centerX, centerY - 100);
            path.lineTo(centerX - 40, centerY - 160);

            path.moveTo(centerX, centerY - 100);
            path.lineTo(centerX + 40, centerY - 160);

            if (streak > 14) {
                // More branches
                path.moveTo(centerX - 40, centerY - 160);
                path.lineTo(centerX - 60, centerY - 200);
                path.moveTo(centerX + 40, centerY - 160);
                path.lineTo(centerX + 60, centerY - 200);
            }
        }
        return path;
    };

    const treePath = getTreePath();

    return (
        <View style={styles.container}>
            <Canvas style={{ flex: 1 }}>
                <Group origin={{ x: centerX, y: centerY }} transform={[{ rotate: sway.value }]}>
                    {/* Seed / Base */}
                    <Circle cx={centerX} cy={centerY} r={8} color={Colors.light.peach700} />

                    {/* Tree Path */}
                    {treePath && (
                        <Path
                            path={treePath}
                            style="stroke"
                            strokeWidth={4}
                            color={Colors.light.peach800}
                            strokeCap="round"
                            strokeJoin="round"
                        >
                        </Path>
                    )}

                    {/* Leaves (Simplified circles for now) */}
                    {streak > 0 && (
                        <Group>
                            <Circle cx={centerX + 20} cy={centerY - 80} r={6} color={Colors.light.sage} />
                            <Circle cx={centerX - 20} cy={centerY - 70} r={5} color={Colors.light.sage} />
                        </Group>
                    )}
                </Group>
            </Canvas>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 400,
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
    },
});
