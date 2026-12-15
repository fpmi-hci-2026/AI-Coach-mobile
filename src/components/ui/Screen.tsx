import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { Platform, SafeAreaView, ScrollView, StatusBar as RNStatusBar, StyleSheet, View } from "react-native";

import { useTheme } from "../../theme/ThemeContext";

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Базовый контейнер экрана: фон, safe-area/статус-бар Android, отступы 8pt. */
export function Screen({ children, scroll = true, contentContainerStyle, testID }: ScreenProps) {
  const { theme } = useTheme();
  const topInset = Platform.OS === "android" ? RNStatusBar.currentHeight ?? 0 : 0;

  if (!scroll) {
    return (
      <SafeAreaView
        testID={testID}
        style={[
          styles.flex,
          {
            backgroundColor: theme.colors.bg,
            paddingTop: topInset,
          },
        ]}
      >
        <View
          style={[
            styles.flex,
            { paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.lg },
            contentContainerStyle,
          ]}
        >
          {children}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      testID={testID}
      style={[
        styles.flex,
        {
          backgroundColor: theme.colors.bg,
          paddingTop: topInset,
        },
      ]}
    >
      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          {
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.lg,
            gap: theme.spacing.md,
            paddingBottom: theme.spacing.xxl,
          },
          contentContainerStyle,
        ]}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
