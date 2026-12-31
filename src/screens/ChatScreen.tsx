import React, { useEffect, useRef, useState } from "react";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors, radius, typography } from "../theme/tokens";
import { ProfileAvatar } from "../components/ProfileAvatar";
import type { LocalMatch } from "../types";

type Props = {
  matches: LocalMatch[];
  selectedMatchId: string | null;
  onSelectMatch: (matchId: string | null) => void;
  onSend: (matchId: string, text: string) => void;
};

export function ChatScreen({ matches, selectedMatchId, onSelectMatch, onSend }: Props) {
  const selected = matches.find((match) => match.id === selectedMatchId) ?? null;

  useEffect(() => {
    if (selectedMatchId && !selected) onSelectMatch(null);
  }, [selectedMatchId, selected, onSelectMatch]);

  if (selected) {
    return (
      <Conversation
        key={selected.id}
        match={selected}
        onBack={() => onSelectMatch(null)}
        onSend={(text) => onSend(selected.id, text)}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>TA DEN FØRSTE SETNINGEN</Text>
      <Text style={styles.title}>Chat</Text>
      <Text style={styles.subtitle}>Samtalene dine samles her.</Text>
      <View style={styles.testNotice}><Ionicons name="information-circle-outline" size={16} color={colors.terracotta} /><Text style={styles.noticeText}>Lokal demochat · Meldinger sendes ikke til ekte personer.</Text></View>
      {matches.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}><Ionicons name="chatbubble-ellipses-outline" size={33} color={colors.terracotta} /></View>
          <Text style={styles.emptyTitle}>Ingen samtaler ennå</Text>
          <Text style={styles.emptyBody}>Når du får en match i testmiljøet, kan du åpne en demochat her.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {matches.map((match) => (
            <Pressable key={match.id} onPress={() => onSelectMatch(match.id)} style={({ pressed }) => [styles.chatRow, pressed && styles.pressed]} accessibilityRole="button">
              <ProfileAvatar uri={match.profile.imageUrl} name={match.profile.name} size={56} />
              <View style={styles.chatText}>
                <Text style={styles.name}>{match.profile.name}</Text>
                <Text style={styles.preview} numberOfLines={1}>{match.messages[match.messages.length - 1]?.text ?? "Start samtalen"}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.terracotta} />
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

type ConversationProps = {
  match: LocalMatch;
  onBack: () => void;
  onSend: (text: string) => void;
};

function Conversation({ match, onBack, onSend }: ConversationProps) {
  const [message, setMessage] = useState("");
  const scrollRef = useRef<ScrollViewInstance | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 100);
    return () => clearTimeout(timer);
  }, [match.messages.length]);

  const submit = () => {
    const clean = message.trim();
    if (!clean) return;
    onSend(clean);
    setMessage("");
  };

  return (
    <KeyboardAvoidingView style={styles.conversation} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={8}>
      <View style={styles.conversationHeader}>
        <Pressable onPress={onBack} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Tilbake til samtalelisten">
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>
        <ProfileAvatar uri={match.profile.imageUrl} name={match.profile.name} size={42} />
        <View style={styles.conversationPerson}>
          <Text style={styles.conversationName}>{match.profile.name}</Text>
          <Text style={styles.onlineLabel}>DEMOPROFIL</Text>
        </View>
      </View>
      <ScrollView ref={scrollRef} style={styles.messages} contentContainerStyle={styles.messageContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.chatDisclaimer}>Dette er en lokal demochat. Ingen meldinger sendes til andre.</Text>
        {match.messages.map((item) => (
          <View key={item.id} style={[styles.bubble, item.sender === "me" ? styles.myBubble : styles.theirBubble]}>
            <Text style={[styles.bubbleText, item.sender === "me" && styles.myBubbleText]}>{item.text}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Skriv en melding…"
          placeholderTextColor={colors.subtle}
          style={styles.messageInput}
          multiline
          maxLength={1000}
          returnKeyType="send"
          blurOnSubmit={false}
          onSubmitEditing={submit}
        />
        <Pressable onPress={submit} style={({ pressed }) => [styles.sendButton, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Send melding" disabled={!message.trim()}>
          <Text style={styles.sendArrow}>↑</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 32, paddingBottom: 28 },
  eyebrow: { color: colors.terracotta, fontSize: 9, fontWeight: "700", letterSpacing: 1.7 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 46, fontWeight: "600", letterSpacing: -1.5, marginTop: 9 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 6 },
  testNotice: { flexDirection: "row", alignItems: "center", gap: 9, borderRadius: 11, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, padding: 12, marginTop: 22 },
  noticeText: { color: colors.subtle, fontSize: 9, lineHeight: 15, letterSpacing: 0.3 },
  empty: { alignItems: "center", paddingHorizontal: 24, paddingTop: 80 },
  emptyIcon: { width: 76, height: 76, borderRadius: 38, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  emptyTitle: { color: colors.cream, fontSize: 21, fontWeight: "600", marginTop: 18 },
  emptyBody: { color: colors.muted, fontSize: 13, lineHeight: 21, textAlign: "center", marginTop: 8 },
  list: { marginTop: 22, gap: 9 },
  chatRow: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: radius.control, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, gap: 13 },
  chatText: { flex: 1 },
  name: { color: colors.cream, fontSize: 14, fontWeight: "700" },
  preview: { color: colors.muted, fontSize: 11, marginTop: 5 },
  pressed: { opacity: 0.76 },
  conversation: { flex: 1, paddingTop: 12 },
  conversationHeader: { height: 64, flexDirection: "row", alignItems: "center", borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line, gap: 10 },
  backButton: { width: 30, alignItems: "flex-start", justifyContent: "center" },
  backArrow: { color: colors.terracotta, fontSize: 34, lineHeight: 36 },
  conversationPerson: { flex: 1 },
  conversationName: { color: colors.cream, fontSize: 14, fontWeight: "700" },
  onlineLabel: { color: colors.terracotta, fontSize: 8, fontWeight: "700", letterSpacing: 1.2, marginTop: 4 },
  messages: { flex: 1 },
  messageContent: { paddingTop: 16, paddingBottom: 20, gap: 10 },
  chatDisclaimer: { color: colors.subtle, fontSize: 9, textAlign: "center", marginBottom: 8 },
  bubble: { maxWidth: "82%", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 17 },
  myBubble: { backgroundColor: colors.terracotta, alignSelf: "flex-end", borderBottomRightRadius: 5 },
  theirBubble: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignSelf: "flex-start", borderBottomLeftRadius: 5 },
  bubbleText: { color: colors.cream, fontSize: 13, lineHeight: 19 },
  myBubbleText: { color: "#1A100D", fontWeight: "600" },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 9, paddingTop: 10, paddingBottom: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  messageInput: { flex: 1, minHeight: 46, maxHeight: 110, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 20, paddingHorizontal: 15, paddingVertical: 11, color: colors.cream, fontSize: 13 },
  sendButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center" },
  sendArrow: { color: "#1A100D", fontSize: 23, fontWeight: "800", marginTop: -2 },
});
