import React, { useState, useEffect } from "react";
import { StyleSheet, View, ScrollView, Dimensions, ImageBackground } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    Easing,
    interpolate,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { PrimaryButton } from "@/components/PrimaryButton";
import { GlassCard } from "@/components/GlassCard";
import { ScalePressable } from "@/components/ScalePressable";
import { LiquidBackground } from "@/components/LiquidBackground";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import { storage } from "@/utils/storage";
import { Program } from "@/types";

const { width, height } = Dimensions.get("window");

export default function ProgramDetailScreen({ route, navigation }: any) {
    const { programId } = route.params;
    const insets = useSafeAreaInsets();
    const [program, setProgram] = useState<Program | null>(null);
    const [activeStep, setActiveStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    // Animation for "Breathing" background
    const breath = useSharedValue(0);

    useEffect(() => {
        loadProgram();
        startBreathing();
    }, []);

    const loadProgram = async () => {
        const programs = await storage.getPrograms();
        const found = programs.find((p) => p.id === programId);
        setProgram(found || null);
    };

    const startBreathing = () => {
        breath.value = withRepeat(
            withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
            -1,
            true
        );
    };

    const animatedBackgroundStyle = useAnimatedStyle(() => ({
        transform: [
            { scale: interpolate(breath.value, [0, 1], [1, 1.05]) },
        ],
        opacity: interpolate(breath.value, [0, 1], [0.8, 1]),
    }));

    if (!program) return null;

    const currentDay = program.days[0]; // Simplified for now

    return (
        <View style={styles.container}>
            {/* Immersive Background */}
            {/* Immersive Background */}
            <Animated.View style={[styles.backgroundContainer, animatedBackgroundStyle]}>
                <LiquidBackground timeOfDay="evening" />
                <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
            </Animated.View>

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top }]}>
                <ScalePressable onPress={() => navigation.goBack()} style={styles.backButtonContainer}>
                    <GlassCard style={styles.backButton}>
                        <Feather name="arrow-left" size={24} color={Colors.light.text} />
                    </GlassCard>
                </ScalePressable>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.titleContainer}>
                    <ThemedText style={styles.programTitle}>{program.title}</ThemedText>
                    <ThemedText style={styles.dayTitle}>Day 1: {currentDay.title}</ThemedText>
                </View>

                {/* Player Card */}
                <GlassCard style={styles.playerCard}>
                    <View style={styles.playerVisual}>
                        <View style={styles.playButtonContainer}>
                            <PrimaryButton
                                title={isPlaying ? "Pause" : "Begin Session"}
                                onPress={() => setIsPlaying(!isPlaying)}
                                style={styles.playButton}
                            />
                        </View>
                    </View>
                    <View style={styles.playerControls}>
                        <ThemedText style={styles.durationText}>15:00</ThemedText>
                        <View style={styles.progressBar}>
                            <View style={[styles.progressFill, { width: "30%" }]} />
                        </View>
                    </View>
                </GlassCard>

                {/* Steps */}
                <View style={styles.stepsContainer}>
                    <ThemedText style={styles.sectionTitle}>Today's Steps</ThemedText>
                    {currentDay.steps.map((step, index) => (
                        <GlassCard key={step.id} style={styles.stepCard}>
                            <View style={styles.stepHeader}>
                                <View style={styles.stepNumber}>
                                    <ThemedText style={styles.stepNumberText}>{index + 1}</ThemedText>
                                </View>
                                <ThemedText style={styles.stepTitle}>{step.title}</ThemedText>
                            </View>
                            <ThemedText style={styles.stepDescription}>{step.description}</ThemedText>
                        </GlassCard>
                    ))}
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.light.backgroundRoot,
    },
    backgroundContainer: {
        ...StyleSheet.absoluteFillObject,
    },
    backgroundImage: {
        flex: 1,
        width: "100%",
        height: "100%",
    },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        zIndex: 10,
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButtonContainer: {
        // Container for the pressable
    },
    backButton: {
        width: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 24,
        padding: 0, // Override default padding
    },
    content: {
        padding: Spacing.lg,
        gap: Spacing.xl,
    },
    titleContainer: {
        marginTop: Spacing.xl,
    },
    programTitle: {
        ...Typography.h3,
        color: "white",
        opacity: 0.9,
        marginBottom: Spacing.xs,
    },
    dayTitle: {
        ...Typography.display,
        fontSize: 32,
        color: "white",
    },
    playerCard: {
        padding: 0,
        overflow: "hidden",
        minHeight: 200,
        justifyContent: "space-between",
    },
    playerVisual: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: Spacing.xl,
    },
    playButtonContainer: {
        width: "100%",
    },
    playButton: {
        backgroundColor: Colors.light.peach500,
    },
    playerControls: {
        padding: Spacing.md,
        backgroundColor: "rgba(0,0,0,0.1)",
    },
    durationText: {
        ...Typography.caption,
        color: Colors.light.text,
        alignSelf: "flex-end",
        marginBottom: Spacing.xs,
    },
    progressBar: {
        height: 4,
        backgroundColor: "rgba(255,255,255,0.3)",
        borderRadius: 2,
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        backgroundColor: Colors.light.peach500,
    },
    stepsContainer: {
        gap: Spacing.md,
    },
    sectionTitle: {
        ...Typography.h3,
        color: "white",
    },
    stepCard: {
        gap: Spacing.sm,
    },
    stepHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.md,
    },
    stepNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: Colors.light.peach500,
        alignItems: "center",
        justifyContent: "center",
    },
    stepNumberText: {
        ...Typography.caption,
        color: "white",
        fontWeight: "bold",
    },
    stepTitle: {
        ...Typography.body,
        fontWeight: "600",
        color: Colors.light.text,
    },
    stepDescription: {
        ...Typography.bodySmall,
        color: Colors.light.textSecondary,
        paddingLeft: 28 + Spacing.md,
    },
});
