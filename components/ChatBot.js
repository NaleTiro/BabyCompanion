import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

// Add: configure your API key securely. Do NOT hardcode the key in source control.
// Example: use react-native-dotenv or other secure store and set GOOGLE_API_KEY there.

const GOOGLE_API_KEY = "AIzaSyAi5ISkfHCquUMh1AypaguGQg5b4hZPTUE"; // <-- set this from env/config (DO NOT commit the key)

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi there! 👋 I'm Baby Bot, your tiny helper! 👶💕\n\nI can help you with:\n\n🍼 Baby feeding tips\n😴 Sleep schedules\n📷 Milestone tracking\n📱 App features\n❓ Baby care questions\n\nWhat would you like to know?",
      isBot: true,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [pulseAnim] = useState(new Animated.Value(1));

  React.useEffect(() => {
    // Pulse animation for the floating button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Replace rule-based getBotResponse with async fetch to Gemini (gemini-2.0-flash)
  // Minimal Gemini call with verbose logging for troubleshooting
  const fetchGeminiResponse = async (userMessage) => {
    if (!GOOGLE_API_KEY) return "Bot is not configured.";

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GOOGLE_API_KEY}`;
      const body = { contents: [{ parts: [{ text: userMessage }] }] };

      console.log("Gemini request endpoint:", endpoint);
      console.log("Gemini request body:", JSON.stringify(body));

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      console.log("Gemini response status:", res.status, res.statusText);
      const rawText = await res.text();
      console.log("Gemini raw response text:", rawText);

      if (!res.ok) {
        console.error("Gemini API error:", res.status, rawText);
        return `Assistant unavailable (status ${res.status}). See console for details.`;
      }

      let data;
      try {
        data = JSON.parse(rawText);
      } catch (parseErr) {
        console.error("Failed to parse Gemini JSON:", parseErr);
        return rawText || "Empty response from assistant.";
      }

      console.log("Gemini parsed response:", JSON.stringify(data));

      // Robust extraction for multiple shapes:
      // - candidates[].content could be an array OR an object with parts[]
      // - fallback to candidates[].text
      let extracted = null;
      const candidates = Array.isArray(data?.candidates) ? data.candidates : [];

      for (const cand of candidates) {
        const content = cand?.content;
        if (!content) {
          if (cand?.text) {
            extracted = cand.text;
            break;
          }
          continue;
        }

        // if content is an array of blocks
        if (Array.isArray(content)) {
          for (const block of content) {
            const parts = block?.parts;
            if (Array.isArray(parts) && parts.length > 0 && parts[0]?.text) {
              extracted = parts[0].text;
              break;
            }
          }
          if (extracted) break;
        } else if (typeof content === "object") {
          // content is an object: content.parts
          const parts = content?.parts;
          if (Array.isArray(parts) && parts.length > 0 && parts[0]?.text) {
            extracted = parts[0].text;
            break;
          }
        }

        // last-resort fallback
        if (cand?.text) {
          extracted = cand.text;
          break;
        }
      }

      // additional fallback shapes
      if (!extracted) {
        const alt = data?.content;
        if (Array.isArray(alt)) {
          for (const block of alt) {
            if (Array.isArray(block?.parts) && block.parts[0]?.text) {
              extracted = block.parts[0].text;
              break;
            }
          }
        }
      }

      return (extracted || JSON.stringify(data)).trim();
    } catch (e) {
      console.error("fetchGeminiResponse error", e);
      return "Error getting response.";
    }
  };

  const handleSend = async () => {
    if (inputText.trim() === "") return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: inputText,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const userText = inputText;
    setInputText("");
    setIsTyping(true);

    // Call Gemini
    const botText = await fetchGeminiResponse(userText);

    const botMessage = {
      id: messages.length + 2,
      text: botText,
      isBot: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, botMessage]);
    setIsTyping(false);
  };

  const quickActions = [
    {
      icon: "baby-bottle",
      text: "Feeding Tips",
      query: "How do I feed my baby?",
    },
    {
      icon: "sleep",
      text: "Sleep Help",
      query: "How much sleep does my baby need?",
    },
    { icon: "star", text: "Milestones", query: "What are baby milestones?" },
    { icon: "help-circle", text: "App Help", query: "How do I use the app?" },
  ];

  const handleQuickAction = (query) => {
    setInputText(query);
    handleSend();
  };

  return (
    <>
      {/* Floating Chat Button */}
      <Animated.View
        style={[styles.floatingButton, { transform: [{ scale: pulseAnim }] }]}
      >
        <TouchableOpacity onPress={() => setIsOpen(true)}>
          <LinearGradient
            colors={["#FFB6C1", "#FFC0CB"]}
            style={styles.chatButton}
          >
            <MaterialCommunityIcons name="baby-face" size={34} color="#FFF" />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>👋</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Chat Modal */}
      <Modal
        visible={isOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.chatContainer}>
              {/* Header */}
              <LinearGradient
                colors={["#FFB6C1", "#FFC0CB"]}
                style={styles.chatHeader}
              >
                <View style={styles.botAvatar}>
                  <MaterialCommunityIcons
                    name="baby-face"
                    size={32}
                    color="#FFF"
                  />
                </View>
                <View style={styles.headerInfo}>
                  <Text style={styles.headerTitle}>Baby Bot 👶</Text>
                  <Text style={styles.headerSubtitle}>Your little helper</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setIsOpen(false)}
                  style={styles.closeButton}
                >
                  <MaterialCommunityIcons name="close" size={24} color="#FFF" />
                </TouchableOpacity>
              </LinearGradient>

              {/* Messages */}
              <ScrollView
                style={styles.messagesContainer}
                contentContainerStyle={styles.messagesContent}
                showsVerticalScrollIndicator={false}
              >
                {messages.map((message) => (
                  <View
                    key={message.id}
                    style={[
                      styles.messageBubble,
                      message.isBot ? styles.botMessage : styles.userMessage,
                    ]}
                  >
                    {message.isBot && (
                      <View style={styles.botIconContainer}>
                        <Text style={styles.botEmoji}>👶</Text>
                      </View>
                    )}
                    <Text
                      style={[
                        styles.messageText,
                        message.isBot ? styles.botText : styles.userText,
                      ]}
                    >
                      {message.text}
                    </Text>
                  </View>
                ))}

                {/* Typing indicator */}
                {isTyping && (
                  <View style={[styles.messageBubble, styles.botMessage]}>
                    <Text style={[styles.messageText, styles.botText]}>
                      Thinking...
                    </Text>
                  </View>
                )}

                {/* Quick Actions */}
                {messages.length === 1 && (
                  <View style={styles.quickActionsContainer}>
                    <Text style={styles.quickActionsTitle}>
                      Quick Questions:
                    </Text>
                    <View style={styles.quickActionsGrid}>
                      {quickActions.map((action, index) => (
                        <TouchableOpacity
                          key={index}
                          style={styles.quickActionButton}
                          onPress={() => {
                            setInputText(action.query);
                            // small delay so input updates visually then send
                            setTimeout(() => handleSend(), 100);
                          }}
                        >
                          <MaterialCommunityIcons
                            name={action.icon}
                            size={24}
                            color="#FFB6C1"
                          />
                          <Text style={styles.quickActionText}>
                            {action.text}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}
              </ScrollView>

              {/* Input */}
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Ask me anything about baby care..."
                  value={inputText}
                  onChangeText={setInputText}
                  onSubmitEditing={handleSend}
                  placeholderTextColor="#999"
                  multiline
                />
                <TouchableOpacity
                  style={[
                    styles.sendButton,
                    inputText.trim() === "" && styles.sendButtonDisabled,
                  ]}
                  onPress={handleSend}
                  disabled={inputText.trim() === ""}
                >
                  {isTyping ? (
                    <ActivityIndicator size="small" color="#FFB6C1" />
                  ) : (
                    <MaterialCommunityIcons
                      name="send"
                      size={24}
                      color={inputText.trim() === "" ? "#CCC" : "#FFB6C1"}
                    />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  floatingButton: {
    position: "absolute",
    bottom: 90,
    right: 20,
    zIndex: 1000,
  },
  chatButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FFB6C1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  badge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#FFF",
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFB6C1",
  },
  badgeText: {
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  chatContainer: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    height: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    paddingTop: 25,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  botAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.9)",
    marginTop: 2,
  },
  closeButton: {
    padding: 5,
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: "#F8F8F8",
  },
  messagesContent: {
    padding: 15,
  },
  messageBubble: {
    maxWidth: "80%",
    marginBottom: 12,
    borderRadius: 18,
    padding: 12,
    paddingHorizontal: 15,
  },
  botMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#FFB6C1",
    flexDirection: "row",
    alignItems: "flex-start",
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#FFB6C1",
  },
  botIconContainer: {
    marginRight: 8,
    marginTop: 0,
  },
  botEmoji: {
    fontSize: 20,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  botText: {
    color: "#333",
    flex: 1,
  },
  userText: {
    color: "#FFF",
  },
  quickActionsContainer: {
    marginTop: 15,
  },
  quickActionsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginBottom: 10,
    marginLeft: 5,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quickActionButton: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    width: "48%",
    borderWidth: 2,
    borderColor: "#FFB6C1",
  },
  quickActionText: {
    fontSize: 12,
    color: "#333",
    marginTop: 6,
    fontWeight: "600",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    paddingBottom: 25,
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  input: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    borderRadius: 25,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 15,
    maxHeight: 100,
    marginRight: 10,
  },
  sendButton: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F5F5",
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});
