import { useState, type ReactNode } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

import { useAuth } from "../auth/AuthContext";
import { LoadingState } from "../components/ui/LoadingState";
import { Screen } from "../components/ui/Screen";
import { CatalogScreen } from "../screens/CatalogScreen";
import { GeneratorScreen } from "../screens/GeneratorScreen";
import { HistoryScreen } from "../screens/HistoryScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { RegisterScreen } from "../screens/RegisterScreen";
import { useTheme } from "../theme/ThemeContext";

type TabName = "generator" | "catalog" | "history" | "profile";

const TABS: { name: TabName; label: string; icon: string }[] = [
  { name: "generator", label: "Генератор", icon: "✦" },
  { name: "catalog", label: "Каталог", icon: "▤" },
  { name: "history", label: "История", icon: "◷" },
  { name: "profile", label: "Профиль", icon: "◉" },
];

function AuthFlow() {
  const [screen, setScreen] = useState<"login" | "register">("login");
  if (screen === "login") {
    return <LoginScreen onNavigateRegister={() => setScreen("register")} />;
  }
  return <RegisterScreen onNavigateLogin={() => setScreen("login")} />;
}

function SplashScreen() {
  return (
    <Screen scroll={false} contentContainerStyle={styles.center} testID="splash-screen">
      <LoadingState label="Загрузка профиля…" />
    </Screen>
  );
}

function MainTabs() {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const [tab, setTab] = useState<TabName>("catalog");

  let content: ReactNode;
  switch (tab) {
    case "generator":
      content = <GeneratorScreen />;
      break;
    case "history":
      content = <HistoryScreen />;
      break;
    case "profile":
      content = <ProfileScreen />;
      break;
    case "catalog":
    default:
      content = <CatalogScreen />;
      break;
  }

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <View style={styles.flex}>{content}</View>
      <SafeAreaView style={{ backgroundColor: colors.surface }}>
        <View
          accessibilityRole="tablist"
          style={{
            flexDirection: "row",
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.surface,
            paddingHorizontal: spacing.xs,
            paddingVertical: spacing.xs,
            gap: spacing.xs,
          }}
        >
          {TABS.map((item) => {
            const active = tab === item.name;
            return (
              <Pressable
                key={item.name}
                accessibilityRole="tab"
                accessibilityLabel={`${item.label}, вкладка`}
                accessibilityState={{ selected: active }}
                onPress={() => setTab(item.name)}
                testID={`tab-${item.name}`}
                style={({ pressed }) => ({
                  flex: 1,
                  minHeight: theme.touchMin + 8,
                  borderRadius: theme.radii.md,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: spacing.xs,
                  gap: 2,
                  backgroundColor: active ? colors.primaryChip : pressed ? colors.chipBg : colors.surface,
                })}
              >
                <Text
                  style={{
                    color: active ? colors.primaryDark : colors.textMuted,
                    fontSize: theme.fonts.body,
                    fontWeight: "700",
                  }}
                >
                  {item.icon}
                </Text>
                <Text
                  style={{
                    color: active ? colors.primaryDark : colors.textMuted,
                    fontSize: theme.fonts.caption,
                    lineHeight: theme.lineHeights.caption,
                    fontWeight: active ? "700" : "600",
                    textAlign: "center",
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </View>
  );
}

/** Корневая навигация: splash → вход/регистрация → основные вкладки. */
export function RootNavigator() {
  const { status } = useAuth();
  if (status === "loading") {
    return <SplashScreen />;
  }
  if (status === "authenticated") {
    return <MainTabs />;
  }
  return <AuthFlow />;
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
});
