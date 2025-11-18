import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Pressable,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
} from "react-native-reanimated";
import { ThemedText } from "./ThemedText";
import { GlassCard } from "./GlassCard";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { voiceService } from "@/utils/voiceService";

interface VoiceSessionProps {
  onTranscriptComplete: (transcript: string, audioUri: string) => void;
  onError?: (error: Error) => void;
}

export function VoiceSession({
  onTranscriptComplete,
  onError,
}: VoiceSessionProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [duration, setDuration] = useState(0);
  const [transcript, setTranscript] = useState("");

  const scale = useSharedValue(1);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRecording) {
      // Start pulse animation
      pulseScale.value = withRepeat(
        withSequence(
          withSpring(1.2, { damping: 2 }),
          withSpring(1, { damping: 2 }),
        ),
        -1,
        false,
      );

      // Duration counter
      interval = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } else {
      pulseScale.value = withSpring(1);
      setDuration(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handleToggleRecording = async () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    try {
      if (isRecording) {
        // Stop recording
        setIsRecording(false);
        setIsProcessing(true);

        const audioUri = await voiceService.stopRecording();

        // Transcribe
        const result = await voiceService.transcribeAudio(audioUri);
        setTranscript(result.text);

        onTranscriptComplete(result.text, audioUri);
        setIsProcessing(false);
      } else {
        // Start recording
        await voiceService.startRecording();
        setIsRecording(true);
        setTranscript("");
      }
    } catch (error) {
      console.error("Voice session error:", error);
      setIsRecording(false);
      setIsProcessing(false);
      if (onError) {
        onError(error as Error);
      }
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <GlassCard style={styles.container}>
      <View style={styles.content}>
        {/* Recording Button */}
        <View style={styles.buttonContainer}>
          {isRecording && (
            <Animated.View style={[styles.pulseRing, pulseAnimatedStyle]} />
          )}
          <Animated.View style={buttonAnimatedStyle}>
            <Pressable
              onPress={handleToggleRecording}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              disabled={isProcessing}
              style={[
                styles.recordButton,
                isRecording && styles.recordButtonActive,
                isProcessing && styles.recordButtonDisabled,
              ]}
            >
              {isProcessing ? (
                <ActivityIndicator
                  size="large"
                  color={Colors.light.textOnPeach}
                />
              ) : (
                <Feather
                  name={isRecording ? "square" : "mic"}
                  size={32}
                  color={Colors.light.textOnPeach}
                />
              )}
            </Pressable>
          </Animated.View>
        </View>

        {/* Status Text */}
        <View style={styles.statusContainer}>
          {isRecording && (
            <>
              <ThemedText style={styles.statusText}>Recording...</ThemedText>
              <ThemedText style={styles.durationText}>
                {formatDuration(duration)}
              </ThemedText>
            </>
          )}
          {isProcessing && (
            <ThemedText style={styles.statusText}>
              Transcribing your message...
            </ThemedText>
          )}
          {!isRecording && !isProcessing && (
            <ThemedText style={styles.instructionText}>
              Tap to start recording
            </ThemedText>
          )}
        </View>

        {/* Transcript Preview */}
        {transcript && (
          <View style={styles.transcriptContainer}>
            <ThemedText style={styles.transcriptLabel}>Transcript:</ThemedText>
            <ThemedText style={styles.transcriptText}>{transcript}</ThemedText>
          </View>
        )}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  content: {
    alignItems: "center",
    gap: Spacing.md,
  },
  buttonContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: Spacing.md,
  },
  pulseRing: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.light.peach200,
    opacity: 0.3,
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.peach500,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.md,
  },
  recordButtonActive: {
    backgroundColor: Colors.light.red,
  },
  recordButtonDisabled: {
    backgroundColor: Colors.light.glassBorder,
    opacity: 0.6,
  },
  statusContainer: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.light.text,
  },
  durationText: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.light.peach500,
    fontVariant: ["tabular-nums"],
  },
  instructionText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  transcriptContainer: {
    width: "100%",
    padding: Spacing.md,
    backgroundColor: Colors.light.peach50,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
  transcriptLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.light.textSecondary,
    textTransform: "uppercase",
  },
  transcriptText: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
  },
});
