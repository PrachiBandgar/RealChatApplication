import API from "@/services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { io } from "socket.io-client";

const socket = io("http://192.168.0.107:5000");

export default function DashboardScreen() {
  const [username, setUsername] = useState("Guest");
  const [messages, setMessages] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  const [status, setStatus] = useState(
    socket.connected ? "Connected" : "Connecting..."
  );

  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    checkAuth();
    loadUser();
    loadUsers();
    loadMessages();

    socket.on("connect", () => {
      setStatus("Connected");
    });

    socket.on("disconnect", () => {
      setStatus("Disconnected");
    });

    socket.on("receiveMessage", (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({
          animated: true,
        });
      }, 100);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("receiveMessage");
    };
  }, []);

  const checkAuth = async () => {
    const token = await AsyncStorage.getItem("token");

    if (!token) {
      router.replace("/login");
    }
  };

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem("user");

      if (userData) {
        const user = JSON.parse(userData);
        setUsername(user.name);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await API.get("/users");
      setUsers(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const loadMessages = async () => {
    try {
      const response = await API.get("/messages");

      setMessages(response.data);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({
          animated: true,
        });
      }, 300);
    } catch (error) {
      console.log(error);
    }
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    socket.emit("sendMessage", {
      sender: username,
      text: message,
    });

    setMessage("");
  };

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");

    socket.disconnect();

    router.replace("/login");
  };

  const renderMessage = ({ item }: any) => {
    const isMine = item.sender === username;

    return (
      <View
        style={[
          styles.messageContainer,
          isMine ? styles.myMessage : styles.otherMessage,
        ]}
      >
        <Text
          style={[
            styles.sender,
            isMine && { color: "#fff" },
          ]}
        >
          {item.sender}
        </Text>

        <Text
          style={[
            styles.messageText,
            isMine && { color: "#fff" },
          ]}
        >
          {item.text}
        </Text>

        <Text
          style={[
            styles.time,
            isMine && { color: "#ddd" },
          ]}
        >
          {new Date(
            item.createdAt || item.timestamp
          ).toLocaleTimeString()}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            Realtime Chat
          </Text>

          <Text style={styles.status}>
            {status}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={logout}
        >
          <Text style={styles.logoutText}>
            Logout
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.usersSection}>
        <Text style={styles.usersTitle}>
          Users
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {users.map((user) => (
            <View
              key={user._id}
              style={styles.userCard}
            >
              <Text style={styles.userName}>
                {user.name}
              </Text>

              <Text style={styles.userEmail}>
                {user.email}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item, index) =>
          item._id || index.toString()
        }
        style={styles.chatArea}
        contentContainerStyle={{
          paddingVertical: 10,
        }}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Type message..."
          value={message}
          onChangeText={setMessage}
          onSubmitEditing={sendMessage}
        />

        <TouchableOpacity
          style={styles.sendButton}
          onPress={sendMessage}
        >
          <Text style={styles.sendText}>
            Send
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
  },

  header: {
    backgroundColor: "#4F46E5",
    paddingTop: 50,
    paddingHorizontal: 15,
    paddingBottom: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },

  status: {
    color: "#ddd",
    marginTop: 5,
  },

  logoutButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 10,
  },

  logoutText: {
    color: "#4F46E5",
    fontWeight: "bold",
  },

  usersSection: {
    backgroundColor: "#fff",
    padding: 10,
  },

  usersTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },

  userCard: {
    backgroundColor: "#F3F4F6",
    padding: 10,
    borderRadius: 12,
    marginRight: 10,
    minWidth: 140,
  },

  userName: {
    fontWeight: "bold",
  },

  userEmail: {
    fontSize: 12,
    color: "#666",
  },

  chatArea: {
    flex: 1,
    paddingHorizontal: 10,
  },

  messageContainer: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 15,
    marginVertical: 5,
  },

  myMessage: {
    backgroundColor: "#4F46E5",
    alignSelf: "flex-end",
  },

  otherMessage: {
    backgroundColor: "#FFFFFF",
    alignSelf: "flex-start",
  },

  sender: {
    fontWeight: "bold",
    marginBottom: 4,
  },

  messageText: {
    fontSize: 15,
    color: "#000",
  },

  time: {
    fontSize: 10,
    marginTop: 5,
    color: "#666",
  },

  inputContainer: {
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#eee",
  },

  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 25,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
  },

  sendButton: {
    backgroundColor: "#4F46E5",
    marginLeft: 10,
    paddingHorizontal: 20,
    justifyContent: "center",
    borderRadius: 25,
  },

  sendText: {
    color: "#fff",
    fontWeight: "bold",
  },
});