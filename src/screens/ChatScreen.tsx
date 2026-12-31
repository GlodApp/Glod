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
      <View style={styles.headingRow}>
        <Text style={styles.title}>Chat</Text>
        <View style={styles.countBadge}>
          <Ionicons name="chatbubble-ellipses" size={14} color={colors.terracotta} />
          <Text style={styles.count}>{matches.length}</Text>
        </View>
      </View>
      {matches.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="chatbubble-ellipses" size={30} color={colors.terracotta} />
          </View>
          <Text style={styles.emptyTitle}>Samtalene starter her</Text>
          <Text style={styles.emptyBody}>Match med en profil for å åpne en samtale.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {matches.map((match) => (
            <Pressable
              key={match.id}
              onPress={() => onSelectMatch(match.id)}
              style={({ pressed }) => [styles.chatRow, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <ProfileAvatar uri={match.profile.imageUrl} name={match.profile.name} size={58} />
              <View style={styles.chatText}>
                <Text style={styles.name}>{match.profile.name}</Text>
                <Text style={styles.preview} numberOfLines={1}>
                  {match.messages[match.messages.length - 1]?.text ?? "Start samtalen"}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.subtle} />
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
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    return () => clearTimeout(timer);
  }, [match.messages.length]);

  const submit = () => {
    const clean = message.trim();
    if (!clean) return;
    onSend(clean);
    setMessage("");
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  };

  return (
    <KeyboardAvoidingView
      style={styles.conversation}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 62 : 0}
    >
      <View style={styles.conversationHeader}>
        <Pressable
          onPress={onBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Tilbake til samtalelisten"
        >
          <Ionicons name="chevron-back" size={23} color={colors.cream} />
        </Pressable>
        <ProfileAvatar uri={match.profile.imageUrl} name={match.profile.name} size={43} />
        <View style={styles.conversationPerson}>
          <Text style={styles.conversationName}>{match.profile.name}</Text>
          <Text style={styles.demoLabel}>DEMO</Text>
        </View>
        <Pressable style={styles.moreButton} accessibilityRole="button" accessibilityLabel="Samtaleinformasjon">
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.muted} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messageContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        <View style={styles.profileIntro}>
          <ProfileAvatar uri={match.profile.imageUrl} name={match.profile.name} size={78} />
          <Text style={styles.profileName}>{match.profile.name}, {match.profile.age}</Text>
          <Text style={styles.profileCity}>{match.profile.city}</Text>
          <Text style={styles.profileBio}>{match.profile.bio}</Text>
        </View>
        <View style={styles.dateDivider}>
          <View style={styles.dateLine} />
          <Text style={styles.dateLabel}>I DAG</Text>
          <View style={styles.dateLine} />
        </View>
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
          placeholder="Skriv en melding"
          placeholderTextColor={colors.subtle}
          style={styles.messageInput}
          multiline
          maxLength={1000}
          textAlignVertical="center"
          blurOnSubmit={false}
          accessibilityLabel="Melding"
        />
        <Pressable
          onPress={submit}
          style={({ pressed }) => [
            styles.sendButton,
            !message.trim() && styles.sendButtonDisabled,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Send melding"
          disabled={!message.trim()}
        >
          <Ionicons name="arrow-up" size={20} color={colors.ink} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 22, paddingBottom: 30, flexGrow: 1 },
  headingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 19 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 44, fontWeight: "800", letterSpacing: -1.6 },
  countBadge: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 8 },
  count: { color: colors.cream, fontSize: 11, fontWeight: "800" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 34, paddingBottom: 60 },
  emptyIcon: { width: 82, height: 82, borderRadius: 28, backgroundColor: colors.terracottaSoft, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center", transform: [{ rotate: "7deg" }] },
  emptyTitle: { color: colors.cream, fontSize: 21, fontWeight: "800", marginTop: 22, letterSpacing: -0.5 },
  emptyBody: { color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 7 },
  list: { gap: 10 },
  chatRow: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 21, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, gap: 13 },
  chatText: { flex: 1, minWidth: 0 },
  name: { color: colors.cream, fontSize: 14, fontWeight: "800" },
  preview: { color: colors.muted, fontSize: 11, marginTop: 6 },
  pressed: { opacity: 0.76, transform: [{ scale: 0.99 }] },
  conversation: { flex: 1, minHeight: 0, paddingTop: 2 },
  conversationHeader: { height: 61, flexDirection: "row", alignItems: "center", borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line, gap: 10 },
  backButton: { width: 30, height: 44, alignItems: "center", justifyContent: "center" },
  conversationPerson: { flex: 1 },
  conversationName: { color: colors.cream, fontSize: 14, fontWeight: "800" },
  demoLabel: { color: colors.terracotta, fontSize: 8, fontWeight: "900", letterSpacing: 1.1, marginTop: 3 },
  moreButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surfaceRaised, alignItems: "center", justifyContent: "center" },
  messages: { flex: 1, minHeight: 0 },
  messageContent: { paddingTop: 19, paddingBottom: 22, gap: 10, flexGrow: 1 },
  profileIntro: { alignItems: "center", paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  profileName: { color: colors.cream, fontSize: 18, fontWeight: "800", marginTop: 11 },
  profileCity: { color: colors.muted, fontSize: 11, marginTop: 3 },
  profileBio: { color: colors.muted, fontSize: 11, lineHeight: 17, textAlign: "center", marginTop: 9 },
  dateDivider: { flexDirection: "row", alignItems: "center", gap: 11, marginVertical: 5 },
  dateLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  dateLabel: { color: colors.subtle, fontSize: 8, fontWeight: "800", letterSpacing: 1.2 },
  bubble: { maxWidth: "82%", paddingHorizontal: 15, paddingVertical: 11, borderRadius: 18 },
  myBubble: { backgroundColor: colors.terracotta, alignSelf: "flex-end", borderBottomRightRadius: 6 },
  theirBubble: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line, alignSelf: "flex-start", borderBottomLeftRadius: 6 },
  bubbleText: { color: colors.cream, fontSize: 13, lineHeight: 19 },
  myBubbleText: { color: colors.ink, fontWeight: "600" },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 9, paddingTop: 10, paddingBottom: 9, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  messageInput: { flex: 1, minHeight: 46, maxHeight: 116, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 23, paddingHorizontal: 16, paddingVertical: 12, color: colors.cream, fontSize: 13 },
  sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center" },
  sendButtonDisabled: { opacity: 0.4 },
});
