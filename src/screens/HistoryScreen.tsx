import { Text } from "react-native";

import { Card } from "../components/ui/Card";
import { Screen } from "../components/ui/Screen";
import { useTheme } from "../theme/ThemeContext";

export function HistoryScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  return (
    <Screen testID="history-screen">
      <Text
        accessibilityRole="header"
        style={{
          color: colors.text,
          fontSize: theme.fonts.h1,
          lineHeight: theme.lineHeights.h1,
          fontWeight: "700",
        }}
      >
        История тренировок
      </Text>
      <Card>
        <Text
          style={{
            color: colors.text,
            fontSize: theme.fonts.h3,
            lineHeight: theme.lineHeights.h3,
            fontWeight: "700",
          }}
        >
          Раздел готовится
        </Text>
        <Text
          style={{
            color: colors.textMuted,
            fontSize: theme.fonts.body,
            lineHeight: theme.lineHeights.body,
          }}
        >
          История появится после подключения генерации и сохранения планов тренировок
          (раздел в разработке). Пока вы можете изучить каталог упражнений и настроить профиль.
        </Text>
      </Card>
    </Screen>
  );
}
