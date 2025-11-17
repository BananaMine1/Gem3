import React, { useState } from "react";
import { TextInput, StyleSheet, ViewStyle, Platform, View } from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { Colors, BorderRadius, Spacing, Typography } from "@/constants/theme";

interface GlassInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  multiline?: boolean;
  numberOfLines?: number;
  style?: ViewStyle;
}

export function GlassInput({
  value,
  onChangeText,
  placeholder,
  multiline = false,
  numberOfLines = 1,
  style,
}: GlassInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const containerStyle = [
    styles.container,
    isFocused && styles.containerFocused,
    multiline && { height: undefined, minHeight: Spacing.inputHeight * 2 },
    style,
  ];

  if (Platform.OS === "ios") {
    return (
      <View style={containerStyle}>
        <BlurView intensity={60} tint="light" style={styles.blur}>
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={Colors.light.textTertiary}
            onFocus={handleFocus}
            onBlur={handleBlur}
            multiline={multiline}
            numberOfLines={numberOfLines}
            style={[
              styles.input,
              multiline && styles.inputMultiline,
            ]}
          />
        </BlurView>
      </View>
    );
  }

  return (
    <View style={[containerStyle, { backgroundColor: Colors.light.glass }]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.light.textTertiary}
        onFocus={handleFocus}
        onBlur={handleBlur}
        multiline={multiline}
        numberOfLines={numberOfLines}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
    overflow: "hidden",
  },
  containerFocused: {
    borderColor: Colors.light.peach500,
    shadowColor: Colors.light.peach500,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  blur: {
    flex: 1,
  },
  input: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    ...Typography.body,
    color: Colors.light.text,
  },
  inputMultiline: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    textAlignVertical: "top",
  },
});
