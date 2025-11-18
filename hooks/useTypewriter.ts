import { useState, useEffect, useRef } from "react";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

interface UseTypewriterProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  enabled?: boolean;
}

export function useTypewriter({
  text,
  speed = 30,
  onComplete,
  enabled = true,
}: UseTypewriterProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const indexRef = useRef(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) {
      setDisplayedText(text);
      return;
    }

    // Reset if text changes significantly (new message)
    // Simple check: if new text starts with old text, it might be an append (streaming)
    // But for this specific "fake streaming" implementation where we get the full text at once:
    if (text !== displayedText && !isTyping) {
      setDisplayedText("");
      indexRef.current = 0;
      setIsTyping(true);
    }
  }, [text, enabled]);

  useEffect(() => {
    if (!isTyping) return;

    timerRef.current = setInterval(() => {
      if (indexRef.current < text.length) {
        setDisplayedText((prev) => prev + text.charAt(indexRef.current));
        indexRef.current += 1;

        // Optional: Add very subtle haptic for typing feel
        // We throttle this to avoid overwhelming the haptic engine
        if (Platform.OS === "ios" && indexRef.current % 3 === 0) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      } else {
        setIsTyping(false);
        if (timerRef.current) clearInterval(timerRef.current);
        if (onComplete) onComplete();
      }
    }, speed);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTyping, text, speed, onComplete]);

  return { displayedText, isTyping };
}
