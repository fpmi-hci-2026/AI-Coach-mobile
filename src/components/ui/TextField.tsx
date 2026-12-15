import { useState } from "react";
import type { StyleProp, TextInputProps, ViewStyle } from "react-native";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { useTheme } from "../../theme/ThemeContext";

type TextFieldProps = Omit<TextInputProps, "style"> & {
  label: string;
  error?: string;
  secureToggle?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
};

/** Поле ввода с подписью, ошибкой валидации и опциональным переключателем пароля. */
export function TextField({
  label,
  error,
  secureToggle = false,
  containerStyle,
  secureTextEntry,
  editable = true,
  ...inputProps
}: TextFieldProps) {
  const { theme } = useTheme();
  const { colors, radii, spacing } = theme;
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  const isSecure = secureToggle ? hidden : secureTextEntry;
  const describedError = error ? `${label}. Ошибка: ${error}` : label;

  return (
    <View style={[{ gap: spacing.xs }, containerStyle]}>
      <Text
        style={{
          color: colors.text,
          fontSize: theme.fonts.small,
          lineHeight: theme.lineHeights.small,
          fontWeight: "600",
        }}
      >
        {label}
      </Text>
      <View
        style={[
          styles.inputRow,
          {
            minHeight: theme.touchMin,
            borderRadius: radii.md,
            borderWidth: focused || error ? 2 : 1,
            borderColor: error ? colors.danger : focused ? colors.primary : colors.borderStrong,
            backgroundColor: editable ? colors.surface : colors.chipBg,
          },
        ]}
      >
        <TextInput
          {...inputProps}
          accessibilityLabel={describedError}
          editable={editable}
          secureTextEntry={isSecure}
          placeholderTextColor={colors.textMuted}
          onFocus={(event) => {
            setFocused(true);
            inputProps.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            inputProps.onBlur?.(event);
          }}
          style={[
            styles.input,
            {
              minHeight: theme.touchMin,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              color: editable ? colors.text : colors.textMuted,
              fontSize: theme.fonts.body,
              lineHeight: theme.lineHeights.body,
            },
          ]}
        />
        {secureToggle ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Показать пароль" : "Скрыть пароль"}
            onPress={() => setHidden((value) => !value)}
            style={({ pressed }) => [
              styles.toggle,
              {
                minHeight: theme.touchMin,
                minWidth: Math.max(theme.touchMin, 68),
                paddingHorizontal: spacing.sm,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text
              style={{
                color: colors.primary,
                fontSize: theme.fonts.small,
                fontWeight: "600",
              }}
            >
              {hidden ? "Показать" : "Скрыть"}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{
            color: colors.danger,
            fontSize: theme.fonts.caption,
            lineHeight: theme.lineHeights.caption,
          }}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  input: {
    flex: 1,
  },
  toggle: {
    alignItems: "center",
    justifyContent: "center",
  },
});
