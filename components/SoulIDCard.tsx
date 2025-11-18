import React, { useEffect } from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import {
    Canvas,
    Rect,
    Skia,
    Shader,
    vec,
    LinearGradient,
    Group,
    RoundedRect,
    BlurMask,
} from "@shopify/react-native-skia";
import Animated, {
    useSharedValue,
    useDerivedValue,
    withRepeat,
    withTiming,
    Easing,
    useAnimatedSensor,
    SensorType,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Typography, BorderRadius, Spacing } from "@/constants/theme";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - Spacing.xl * 2;
const CARD_HEIGHT = 200;

interface SoulIDCardProps {
    name: string;
    joinedDate: string;
    daysOfGrowth: number;
}

const holographicShader = Skia.RuntimeEffect.Make(`
  uniform float2 resolution;
  uniform float time;
  uniform float2 pointer;

  vec3 palette( in float t, in vec3 a, in vec3 b, in vec3 c, in vec3 d ) {
    return a + b*cos( 6.28318*(c*t+d) );
  }

  vec4 main(vec2 xy) {
    vec2 uv = xy / resolution.xy;
    vec3 finalColor = vec3(0.0);
    
    // Iridescent colors
    vec3 a = vec3(0.5, 0.5, 0.5);
    vec3 b = vec3(0.5, 0.5, 0.5);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.263, 0.416, 0.557);

    // Movement based on time and tilt (pointer)
    vec2 pos = uv * 2.0 - 1.0;
    pos += pointer * 0.5;
    
    float d0 = length(pos);
    
    vec3 col = palette(d0 + time * 0.4, a, b, c, d);
    
    // Holographic bands
    float holograph = sin(uv.y * 20.0 + time * 2.0 + uv.x * 10.0) * 0.1;
    col += holograph;

    // Glass reflection
    float reflection = smoothstep(0.4, 0.6, sin(uv.x * 4.0 + uv.y * 2.0 + time));
    col += vec3(1.0) * reflection * 0.2;

    return vec4(col, 0.15); // Low opacity for glass effect
  }
`)!;

export function SoulIDCard({ name, joinedDate, daysOfGrowth }: SoulIDCardProps) {
    const time = useSharedValue(0);
    const sensor = useAnimatedSensor(SensorType.GYROSCOPE);

    useEffect(() => {
        time.value = withRepeat(
            withTiming(10, { duration: 20000, easing: Easing.linear }),
            -1,
            false
        );
    }, []);

    const uniforms = useDerivedValue(() => {
        const { x, y } = sensor.sensor.value;
        return {
            resolution: vec(CARD_WIDTH, CARD_HEIGHT),
            time: time.value,
            pointer: vec(y, x), // Map gyro to pointer
        };
    });

    return (
        <View style={styles.container}>
            <View style={styles.cardContainer}>
                <Canvas style={styles.canvas}>
                    <RoundedRect
                        x={0}
                        y={0}
                        width={CARD_WIDTH}
                        height={CARD_HEIGHT}
                        r={24}
                    >
                        <Shader source={holographicShader} uniforms={uniforms} />
                    </RoundedRect>

                    {/* Border Glow */}
                    <RoundedRect
                        x={0}
                        y={0}
                        width={CARD_WIDTH}
                        height={CARD_HEIGHT}
                        r={24}
                        style="stroke"
                        strokeWidth={2}
                        color="rgba(255, 255, 255, 0.3)"
                    />
                </Canvas>

                <View style={styles.content}>
                    <View style={styles.header}>
                        <ThemedText style={styles.label}>SOUL ID</ThemedText>
                        <ThemedText style={styles.idNumber}>#{Math.floor(Math.random() * 10000).toString().padStart(4, '0')}</ThemedText>
                    </View>

                    <View style={styles.mainInfo}>
                        <ThemedText style={styles.name}>{name}</ThemedText>
                        <ThemedText style={styles.joined}>Joined {joinedDate}</ThemedText>
                    </View>

                    <View style={styles.footer}>
                        <View>
                            <ThemedText style={styles.statLabel}>Growth</ThemedText>
                            <ThemedText style={styles.statValue}>{daysOfGrowth} Days</ThemedText>
                        </View>
                        <View>
                            <ThemedText style={styles.statLabel}>Status</ThemedText>
                            <ThemedText style={styles.statValue}>Awakening</ThemedText>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        marginVertical: Spacing.md,
    },
    cardContainer: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        borderRadius: 24,
        overflow: "hidden",
        backgroundColor: "rgba(255, 255, 255, 0.05)", // Base glass
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.1)",
    },
    canvas: {
        ...StyleSheet.absoluteFillObject,
    },
    content: {
        flex: 1,
        padding: Spacing.lg,
        justifyContent: "space-between",
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    label: {
        ...Typography.caption,
        color: "rgba(255, 255, 255, 0.6)",
        letterSpacing: 2,
        fontWeight: "700",
    },
    idNumber: {
        ...Typography.caption,
        fontFamily: "Courier", // Monospace feel
        color: "rgba(255, 255, 255, 0.4)",
    },
    mainInfo: {
        gap: 4,
    },
    name: {
        ...Typography.h2,
        color: "#FFFFFF",
        textShadowColor: "rgba(255, 255, 255, 0.3)",
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },
    joined: {
        ...Typography.bodySmall,
        color: "rgba(255, 255, 255, 0.7)",
    },
    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: "rgba(255, 255, 255, 0.1)",
        paddingTop: Spacing.md,
    },
    statLabel: {
        ...Typography.caption,
        color: "rgba(255, 255, 255, 0.5)",
        marginBottom: 2,
    },
    statValue: {
        ...Typography.body,
        color: "#FFFFFF",
        fontWeight: "600",
    },
});
