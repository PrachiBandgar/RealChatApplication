import { StyleSheet, View, FlatList } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

const tasks = [
  {
    id: "1",
    title: "Learn React Native",
    status: "Completed",
  },
  {
    id: "2",
    title: "Build TaskTracker App",
    status: "Pending",
  },
];

export default function HomeScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">TaskTracker</ThemedText>

      <ThemedText style={styles.subtitle}>
        Manage your daily tasks
      </ThemedText>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.taskCard}>
            <ThemedText type="defaultSemiBold">
              {item.title}
            </ThemedText>

            <ThemedText>
              Status: {item.status}
            </ThemedText>
          </View>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },

  subtitle: {
    marginTop: 10,
    marginBottom: 20,
  },

  taskCard: {
    padding: 15,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 10,
  },
});