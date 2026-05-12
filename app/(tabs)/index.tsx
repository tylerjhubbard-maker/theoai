//import * as InAppPurchases from "expo-in-app-purchases";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getAIResponse, type Mode } from "./openai";



type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [mode, setMode] = useState<Mode>("Tutor");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingAI, setLoadingAI] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const [isProUser, setIsProUser] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const sidebarAnim = useRef(new Animated.Value(-220)).current;

  // Connect to IAP
  //useEffect(() => {
   // InAppPurchases.connectAsync();
    //return () => {
     // InAppPurchases.disconnectAsync();
   // };
  //}, []);

  // Purchase listener
  //useEffect(() => {
  //InAppPurchases.setPurchaseListener((result) => {
      //const { responseCode, results } = result;

     // if (responseCode === InAppPurchases.IAPResponseCode.OK && results
     // ) {
      //  results.forEach((purchase) => {
       //   if (
        //    !purchase.acknowledged &&
         //   purchase.productId === "AIquinas.pro"
         // ) {
         //   setIsProUser(true);
         //   InAppPurchases.finishTransactionAsync(purchase, true);
         // }
       // });
     // }
    //}
  //);
//}, []);

  const buyPro = () => {
    setIsProUser(true);
  };

  // Sidebar animation
  useEffect(() => {
    Animated.timing(sidebarAnim, {
      toValue: sidebarOpen ? 0 : -220,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [sidebarOpen]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Free users get a paywall response
    if (!__DEV__) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Upgrade to Pro to use GPT-4.1 and full memory!" },
      ]);
      return;
    }

    setLoadingAI(true);
    try {
      const context = [...messages.slice(-10), userMsg]; // Last 10 messages for context
      const aiText = await getAIResponse(context, mode, isProUser);
      setMessages((prev) => [...prev, { role: "assistant", content: aiText }]);
      scrollRef.current?.scrollToEnd({ animated: true });
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Error getting AI response." },
      ]);
    } finally {
      setLoadingAI(false);
    }
  };

  const clearChat = () => setMessages([]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0f0f14" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Sidebar overlay */}
      {sidebarOpen && (
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Animated.View
        style={[styles.sidebar, { transform: [{ translateX: sidebarAnim }] }]}
      >
        {!isProUser && (
          <TouchableOpacity onPress={buyPro}>
            <Text style={styles.sidebarText}>Upgrade to Pro</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={clearChat}>
          <Text style={styles.sidebarText}>+ New Chat</Text>
        </TouchableOpacity>
        {isProUser && (
          <TouchableOpacity onPress={() => setShowMemory(!showMemory)}>
            <Text style={styles.sidebarText}>Memory</Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Sidebar toggle button */}
      <TouchableOpacity
        style={styles.sidebarToggle}
        onPress={() => setSidebarOpen(!sidebarOpen)}
      >
        <Text style={{ color: "#fff", fontSize: 24 }}>☰</Text>
      </TouchableOpacity>

      {/* Main content */}
      <Animated.View style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>AIquinas</Text>
          <Text style={{ color: "#aaa", textAlign: "center", marginBottom: 12 }}>
            Theology - Philosophy - Apologetics
          </Text>
          <View style={styles.modeRow}>
            {(["Tutor", "Summa", "Debate", "Patristics", "Prayer"] as Mode[]).map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => setMode(m)}
                style={[styles.modeButton, mode === m && styles.modeButtonActive]}
              >
                <Text style={styles.modeText}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Memory view */}
        {showMemory && isProUser && (
          <ScrollView style={styles.memory}>
            {messages.map((msg, i) => (
              <Text key={i} style={styles.memoryText}>
                [{msg.role}] {msg.content}
              </Text>
            ))}
          </ScrollView>
        )}

        {/* Chat */}
        {!showMemory && (
          <ScrollView
            style={styles.chat}
            ref={scrollRef}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.map((msg, i) => (
              <View
                key={i}
                style={[styles.message, msg.role === "user" ? styles.userMessage : styles.aiMessage]}
              >
                <Text style={styles.messageText}>{msg.content}</Text>
              </View>
            ))}

            {loadingAI && (
              <View style={[styles.message, styles.aiMessage]}>
                <Text style={styles.messageText}>AI is thinking...</Text>
              </View>
            )}
          </ScrollView>
        )}

        {/* Input */}
        {!showMemory && (
          <View style={styles.inputRow}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={`Ask about ${mode}: Aquinas, Augustine, Aristotle, Scripture...`}
              placeholderTextColor="#888"
              style={styles.input}
              multiline
              numberOfLines={2}
              editable={!loadingAI}
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={sendMessage}
              disabled={loadingAI}
            >
              <Text style={styles.sendText}>➤</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  sidebarToggle: { position: "absolute", top: 90, left: 20, zIndex: 20 },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    height: "100%",
    width: "100%",
    backgroundColor: "#00000088",
    zIndex: 10,
  },
  sidebar: {
    position: "absolute",
    top: 0,
    left: 0,
    height: "100%",
    width: 220,
    backgroundColor: "#111",
    paddingTop: 60,
    paddingHorizontal: 12,
    zIndex: 11,
  },
  sidebarText: { color: "#fff", fontSize: 16, marginVertical: 12 },
  header: { marginTop: 80 },
  title: { color: "#fff", fontSize: 28, fontWeight: "700", textAlign: "center", marginBottom: 20 },
  modeRow: { flexDirection: "row", justifyContent: "center", marginBottom: 10 },
  modeButton: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20, backgroundColor: "#222", marginHorizontal: 6 },
  modeButtonActive: { backgroundColor: "#6c5ce7" },
  modeText: { color: "#fff", fontSize: 14 },
  chat: { flex: 1, marginVertical: 10, paddingBottom: 100 },
  memory: { flex: 1, marginVertical: 10, backgroundColor: "#1a1a2e", padding: 10, borderRadius: 12 },
  memoryText: { color: "#fff", fontSize: 14, marginBottom: 6 },
  message: { padding: 12, borderRadius: 12, marginBottom: 8, maxWidth: "85%" },
  userMessage: { backgroundColor: "#6c5ce7", alignSelf: "flex-end" },
  aiMessage: { backgroundColor: "#1e1e2a", alignSelf: "flex-start" },
  messageText: { color: "#fff", fontSize: 15 },
  inputRow: { flexDirection: "row", alignItems: "center", marginBottom: Platform.OS === "ios" ? 30 : 20 },
  input: { flex: 1, backgroundColor: "#1e1e2a", color: "#fff", paddingVertical: 12, paddingHorizontal: 14, borderRadius: 25, fontSize: 15 },
  sendButton: { marginLeft: 10, backgroundColor: "#6c5ce7", width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  sendText: { color: "#fff", fontSize: 18 },
  paywall: { padding: 12, backgroundColor: "#222", borderRadius: 12, margin: 10, alignItems: "center" },
  buyButton: { backgroundColor: "#6c5ce7", padding: 12, borderRadius: 20, marginTop: 12, alignItems: "center" },
});