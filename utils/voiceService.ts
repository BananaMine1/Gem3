import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";

const BACKEND_API_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL || "http://localhost:3000";

/**
 * Voice AI Service - Handles voice recording, transcription, and text-to-speech
 */

export type RecordingState = {
  isRecording: boolean;
  duration: number;
  uri?: string;
};

export type TranscriptionResult = {
  text: string;
  confidence: number;
  duration: number;
};

class VoiceService {
  private recording: Audio.Recording | null = null;
  private sound: Audio.Sound | null = null;

  async initialize(): Promise<void> {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });
    } catch (error) {
      console.error("Failed to initialize audio:", error);
      throw error;
    }
  }

  async startRecording(): Promise<void> {
    try {
      await this.initialize();

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );

      this.recording = recording;
    } catch (error) {
      console.error("Failed to start recording:", error);
      throw error;
    }
  }

  async stopRecording(): Promise<string> {
    if (!this.recording) {
      throw new Error("No active recording");
    }

    try {
      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      this.recording = null;

      if (!uri) {
        throw new Error("Failed to get recording URI");
      }

      return uri;
    } catch (error) {
      console.error("Failed to stop recording:", error);
      throw error;
    }
  }

  async getRecordingStatus(): Promise<Audio.RecordingStatus | null> {
    if (!this.recording) {
      return null;
    }

    try {
      return await this.recording.getStatusAsync();
    } catch (error) {
      console.error("Failed to get recording status:", error);
      return null;
    }
  }

  async transcribeAudio(audioUri: string): Promise<TranscriptionResult> {
    try {
      // Read audio file
      const audioData = await FileSystem.readAsStringAsync(audioUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Send to backend for transcription
      const response = await fetch(`${BACKEND_API_URL}/voice/transcribe`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          audio: audioData,
          format: "m4a", // iOS default format
        }),
      });

      if (!response.ok) {
        throw new Error(`Transcription failed: ${response.status}`);
      }

      const data = await response.json();

      return {
        text: data.text,
        confidence: data.confidence || 1.0,
        duration: data.duration || 0,
      };
    } catch (error) {
      console.error("Transcription error:", error);
      throw error;
    }
  }

  async textToSpeech(text: string): Promise<string> {
    try {
      const response = await fetch(`${BACKEND_API_URL}/voice/tts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          voice: "alloy", // OpenAI voice option
        }),
      });

      if (!response.ok) {
        throw new Error(`TTS failed: ${response.status}`);
      }

      const data = await response.json();

      // Save audio to local file system
      const audioUri = `${FileSystem.cacheDirectory}tts_${Date.now()}.mp3`;
      await FileSystem.writeAsStringAsync(audioUri, data.audio, {
        encoding: FileSystem.EncodingType.Base64,
      });

      return audioUri;
    } catch (error) {
      console.error("TTS error:", error);
      throw error;
    }
  }

  async playAudio(uri: string): Promise<void> {
    try {
      // Unload previous sound if any
      if (this.sound) {
        await this.sound.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true },
      );

      this.sound = sound;

      // Set up completion callback
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.error("Failed to play audio:", error);
      throw error;
    }
  }

  async stopAudio(): Promise<void> {
    if (this.sound) {
      try {
        await this.sound.stopAsync();
        await this.sound.unloadAsync();
        this.sound = null;
      } catch (error) {
        console.error("Failed to stop audio:", error);
      }
    }
  }

  async cleanup(): Promise<void> {
    if (this.recording) {
      try {
        await this.recording.stopAndUnloadAsync();
        this.recording = null;
      } catch (error) {
        console.error("Failed to cleanup recording:", error);
      }
    }

    if (this.sound) {
      try {
        await this.sound.unloadAsync();
        this.sound = null;
      } catch (error) {
        console.error("Failed to cleanup sound:", error);
      }
    }
  }
}

export const voiceService = new VoiceService();

/**
 * Voice journaling helper - transcribe and optionally summarize
 */
export async function processVoiceJournal(audioUri: string): Promise<{
  transcript: string;
  summary?: string;
  suggestedMood?: "great" | "good" | "okay" | "difficult" | "struggling";
}> {
  try {
    // Transcribe audio
    const transcription = await voiceService.transcribeAudio(audioUri);

    // Send to backend for processing
    const response = await fetch(`${BACKEND_API_URL}/voice/process-journal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transcript: transcription.text,
      }),
    });

    if (!response.ok) {
      // Return just transcript if processing fails
      return {
        transcript: transcription.text,
      };
    }

    const data = await response.json();

    return {
      transcript: transcription.text,
      summary: data.summary,
      suggestedMood: data.suggestedMood,
    };
  } catch (error) {
    console.error("Voice journal processing error:", error);
    throw error;
  }
}
