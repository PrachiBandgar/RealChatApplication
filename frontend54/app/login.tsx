import API from "@/services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      await AsyncStorage.setItem(
        "token",
        response.data.token
      );

      await AsyncStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      Alert.alert(
        "Success",
        response.data.message
      );

      router.replace("/dashboard");
    } catch (error: any) {
  console.log("LOGIN ERROR:", error);

  Alert.alert(
    "Login Error",
    JSON.stringify({
      message: error.message,
      code: error.code,
      status: error.response?.status,
    })
  );
}
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.logo}>💬</Text>

        <Text style={styles.title}>
          Realtime Chat
        </Text>

        <Text style={styles.subtitle}>
          Login to continue chatting
        </Text>

        <TextInput
          placeholder="Enter Email"
          placeholderTextColor="#999"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />

        <TextInput
          placeholder="Enter Password"
          placeholderTextColor="#999"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={handleLogin}
          returnKeyType="done"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
        >
          <Text style={styles.buttonText}>
            LOGIN
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            router.push("/register")
          }
        >
          <Text style={styles.link}>
            Don't have an account? Register
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F4F5FC",
    paddingHorizontal: 20,
  },

  card: {
    width: "100%",
    maxWidth: 650,
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    padding: 35,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.08,
    shadowRadius: 20,

    elevation: 10,
  },

  logo: {
    fontSize: 60,
    textAlign: "center",
    marginBottom: 10,
  },

  title: {
    fontSize: 42,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4F46E5",
  },

  subtitle: {
    textAlign: "center",
    color: "#6B7280",
    marginTop: 12,
    marginBottom: 40,
    fontSize: 18,
  },

  input: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    fontSize: 16,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.03,
    shadowRadius: 6,

    elevation: 2,
  },

  button: {
    backgroundColor: "#4F46E5",
    padding: 18,
    borderRadius: 18,
    marginTop: 10,

    shadowColor: "#4F46E5",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,

    elevation: 8,
  },

  buttonText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 18,
    letterSpacing: 1,
  },

  link: {
    textAlign: "center",
    marginTop: 25,
    color: "#4F46E5",
    fontWeight: "600",
    fontSize: 16,
  },
});