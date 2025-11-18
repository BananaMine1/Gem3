import { useState, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

export type VoiceMode = 'idle' | 'listening' | 'thinking' | 'speaking';

export function useVoiceInteraction() {
    const [mode, setMode] = useState<VoiceMode>('idle');
    const [metering, setMetering] = useState(0); // -160 to 0 (dB)
    const [permissionResponse, requestPermission] = Audio.usePermissions();
    const recordingRef = useRef<Audio.Recording | null>(null);

    // Mock AI responses for now
    const AI_RESPONSES = [
        "I hear you. Take a deep breath.",
        "It's okay to feel this way. I'm here.",
        "Let it all out. You are safe.",
        "That sounds heavy. I'm listening.",
        "You are doing great. Keep going.",
    ];

    useEffect(() => {
        // Request permissions on mount
        (async () => {
            if (Platform.OS !== 'web') {
                await requestPermission();
            }
        })();
    }, []);

    const startListening = async () => {
        try {
            if (recordingRef.current) {
                await stopListening();
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });

            const { recording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY,
                (status) => {
                    if (status.isRecording) {
                        // Normalize metering: -160 (silence) to 0 (loud) -> 0 to 1
                        // Typical voice range is roughly -60dB to -10dB
                        const db = status.metering || -160;
                        const normalized = Math.max(0, (db + 60) / 60);
                        setMetering(normalized);
                    }
                },
                100 // Update every 100ms
            );

            recordingRef.current = recording;
            setMode('listening');
        } catch (err) {
            console.error('Failed to start recording', err);
        }
    };

    const stopListening = async () => {
        setMode('thinking');
        setMetering(0);

        if (!recordingRef.current) return;

        try {
            await recordingRef.current.stopAndUnloadAsync();
        } catch (err) {
            // Ignore if already stopped
        }
        recordingRef.current = null;

        // Simulate "Thinking" delay
        setTimeout(() => {
            speakResponse();
        }, 1500);
    };

    const speakResponse = () => {
        setMode('speaking');
        const response = AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];

        Speech.speak(response, {
            onDone: () => setMode('idle'),
            onStopped: () => setMode('idle'),
            pitch: 1.0,
            rate: 0.9, // Slightly slower for calming effect
        });
    };

    return {
        mode,
        metering,
        startListening,
        stopListening,
    };
}
