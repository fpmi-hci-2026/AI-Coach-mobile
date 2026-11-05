import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Coach</Text>
      <Text style={styles.text}>
        Мобильный клиент AI-фитнес-ассистента. Каркас лабораторной работы №4.
      </Text>
      <Text style={styles.hint}>
        API: {process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000"}
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f5f7fa",
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 12,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    color: "#374151",
    marginBottom: 8,
  },
  hint: {
    fontSize: 13,
    color: "#6b7280",
  },
});
