import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Platform,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedText } from "@/components/ThemedText";
import {
  Spacing,
  Colors,
  Typography,
  BorderRadius,
  Shadows,
} from "@/constants/theme";
import { ScreenKeyboardAwareScrollView } from "@/components/ScreenKeyboardAwareScrollView";
import { GlassCard } from "@/components/GlassCard";
import { GlassInput } from "@/components/GlassInput";
import { storage } from "@/utils/storage";
import { sendChatMessage } from "@/utils/openai";
import { ChatMessage } from "@/types";

const promptIdeas = [
  "Daily grounding practices when anxiety spikes",
  "Compassionate ways to set a boundary",
  "How to celebrate small wins this week",
];

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    const history = await storage.getChatHistory();
    setMessages(history);
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    setTimeout(
      () => scrollViewRef.current?.scrollToEnd({ animated: true }),
      100,
    );

    const aiResponse = await sendChatMessage(
      updatedMessages.map((m) => ({ role: m.role, content: m.content })),
    );

    const assistantMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: aiResponse,
      timestamp: new Date().toISOString(),
    };

    const finalMessages = [...updatedMessages, assistantMessage];
    setMessages(finalMessages);
    await storage.saveChatHistory(finalMessages);
    setLoading(false);

    setTimeout(
      () => scrollViewRef.current?.scrollToEnd({ animated: true }),
      100,
    );
  };

  return (
    <View style={styles.container}>
      <ScreenKeyboardAwareScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>AI Companion</ThemedText>
            <ThemedText style={styles.subtitle}>
              Your supportive guide through this journey
            </ThemedText>
          </View>

          {messages.length === 0 && (
            <>
              <GlassCard>
                <ThemedText style={styles.welcomeText}>
                  Hi! I'm here to support you through your journey. How are you
                  feeling today?
                </ThemedText>
              </GlassCard>

              <GlassCard style={styles.tipsCard}>
                <ThemedText style={styles.tipsTitle}>
                  Try asking about:
                </ThemedText>
                <View style={styles.tipsList}>
                  {promptIdeas.map((tip) => (
                    <ThemedText key={tip} style={styles.tipItem}>
                      • {tip}
                    </ThemedText>
                  ))}
                </View>
              </GlassCard>
            </>
          )}

          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageContainer,
                message.role === "user" && styles.userMessageContainer,
              ]}
            >
              <View
                style={[
                  styles.messageBubble,
                  message.role === "user" && styles.userBubble,
                  message.role === "assistant" && styles.assistantBubble,
                ]}
              >
                <ThemedText
                  style={[
                    styles.messageText,
                    message.role === "user" && styles.userMessageText,
                  ]}
                >
                  {message.content}
                </ThemedText>
              </View>
            </View>
          ))}

          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={Colors.light.peach500} />
              <ThemedText style={styles.loadingText}>Thinking...</ThemedText>
            </View>
          )}
        </View>
      </ScreenKeyboardAwareScrollView>

      <View
        style={[
          styles.inputContainer,
          {
            bottom:
              insets.bottom + Spacing.sm + Spacing.tabBarHeight + Spacing.sm,
          },
        ]}
      >
        {Platform.OS === "ios" ? (
          <BlurView intensity={60} tint="light" style={styles.inputPill}>
            <GlassInput
              value={input}
              onChangeText={setInput}
              placeholder="Share what's on your mind..."
              style={styles.input}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <Pressable
              onPress={handleSend}
              disabled={!input.trim() || loading}
              style={[
                styles.sendButton,
                (!input.trim() || loading) && styles.sendButtonDisabled,
              ]}
            >
              <ThemedText style={styles.sendIcon}>→</ThemedText>
            </Pressable>
          </BlurView>
        ) : (
          <View
            style={[styles.inputPill, { backgroundColor: Colors.light.glass }]}
          >
            <GlassInput
              value={input}
              onChangeText={setInput}
              placeholder="Share what's on your mind..."
              style={styles.input}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <Pressable
              onPress={handleSend}
              disabled={!input.trim() || loading}
              style={[
                styles.sendButton,
                (!input.trim() || loading) && styles.sendButtonDisabled,
              ]}
            >
              <ThemedText style={styles.sendIcon}>→</ThemedText>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.backgroundRoot,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.h1,
    color: Colors.light.text,
    textAlign: "center",
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
    textAlign: "center",
  },
  welcomeText: {
    ...Typography.body,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  tipsCard: {
    gap: Spacing.sm,
  },
  tipsTitle: {
    ...Typography.h4,
    color: Colors.light.text,
  },
  tipsList: {
    gap: Spacing.xs,
  },
  tipItem: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
  },
  messageContainer: {
    flexDirection: "row",
    marginBottom: Spacing.sm,
  },
  userMessageContainer: {
    justifyContent: "flex-end",
  },
  messageBubble: {
    maxWidth: "80%",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  userBubble: {
    backgroundColor: Colors.light.peach500,
  },
  assistantBubble: {
    backgroundColor: Colors.light.glass,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
  },
  messageText: {
    ...Typography.body,
    color: Colors.light.text,
  },
  userMessageText: {
    color: Colors.light.textOnPeach,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  loadingText: {
    ...Typography.bodySmall,
    color: Colors.light.textTertiary,
  },
  inputContainer: {
    position: "absolute",
    left: Spacing.lg,
    right: Spacing.lg,
  },
  inputPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.pill,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
    overflow: "hidden",
    ...Shadows.glass,
  },
  input: {
    flex: 1,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.peach500,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.sm,
  },
  sendButtonDisabled: {
    backgroundColor: Colors.light.glassBorder,
    opacity: 0.5,
  },
  sendIcon: {
    fontSize: 24,
    color: Colors.light.textOnPeach,
    fontWeight: "600",
  },
});
