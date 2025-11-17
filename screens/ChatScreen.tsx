import React, { useState, useEffect, useRef } from "react";
import { StyleSheet, View, ScrollView, Platform, ActivityIndicator } from "react-native";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors, Typography, BorderRadius } from "@/constants/theme";
import { ScreenKeyboardAwareScrollView } from "@/components/ScreenKeyboardAwareScrollView";
import { GlassCard } from "@/components/GlassCard";
import { GlassInput } from "@/components/GlassInput";
import { PrimaryButton } from "@/components/PrimaryButton";
import { storage } from "@/utils/storage";
import { sendChatMessage } from "@/utils/openai";
import { ChatMessage } from "@/types";

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadMessages();
    checkApiKey();
  }, []);

  const loadMessages = async () => {
    const history = await storage.getChatHistory();
    setMessages(history);
  };

  const checkApiKey = () => {
    setHasApiKey(false);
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

    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);

    const aiResponse = hasApiKey
      ? await sendChatMessage(
          updatedMessages.map((m) => ({ role: m.role, content: m.content })),
          ""
        )
      : "I'm your AI companion. To enable full conversations, please add your OpenAI API key in settings. For now, I'm here to remind you that you're doing great, and every day is progress.";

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

    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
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
            <GlassCard>
              <ThemedText style={styles.welcomeText}>
                Hi! I'm here to support you through your journey. How are you feeling today?
              </ThemedText>
            </GlassCard>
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

      <View style={styles.inputContainer}>
        <GlassInput
          value={input}
          onChangeText={setInput}
          placeholder="Type your message..."
          style={styles.input}
        />
        <PrimaryButton
          title="Send"
          onPress={handleSend}
          disabled={!input.trim() || loading}
          style={styles.sendButton}
        />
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
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  welcomeText: {
    ...Typography.body,
    color: Colors.light.textSecondary,
    textAlign: "center",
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
    flexDirection: "row",
    gap: Spacing.sm,
    padding: Spacing.lg,
    backgroundColor: Colors.light.backgroundRoot,
    borderTopWidth: 1.5,
    borderTopColor: Colors.light.glassBorder,
  },
  input: {
    flex: 1,
  },
  sendButton: {
    width: 80,
  },
});
