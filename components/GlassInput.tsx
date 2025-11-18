import React, { useState } from "react";
import { TextInput, StyleSheet, ViewStyle, Platform, View } from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Colors, BorderRadius, Spacing, Typography, Gradients } from "@/constants/theme";

interface GlassInputProps extends React.ComponentProps<typeof TextInput> {
  style?: ViewStyle;
}

export function GlassInput({
  style,
  ...props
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
    props.multiline && { height: undefined, minHeight: Spacing.inputHeight * 2 },
    style,
  ];

  if (Platform.OS === "ios") {
    return (
      <View style={containerStyle}>
        <BlurView intensity={60} tint="light" style={styles.blur}>
          <TextInput
            {...props}
            placeholderTextColor={Colors.light.textTertiary}
            onFocus={(e) => {
              handleFocus();
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              handleBlur();
              props.onBlur?.(e);
            }}
            style={[styles.input, props.multiline && styles.inputMultiline]}
          />
        </BlurView>
      </View>
    );
  }

  return (
    <View style={[containerStyle, { backgroundColor: Colors.light.glass }]}>
      <LinearGradient
        colors={Gradients.glassShimmer}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.androidGradient}
      />
      <TextInput
        {...props}
        placeholderTextColor={Colors.light.textTertiary}
        onFocus={(e) => {
          handleFocus();
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          handleBlur();
          props.onBlur?.(e);
        }}
        style={[styles.input, props.multiline && styles.inputMultiline]}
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
  androidGradient: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.6,
  },
});
