import React, { useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors, typography } from "../theme/tokens";
import { ProfileAvatar } from "../components/ProfileAvatar";
import type { ChatMessage, LocalMatch } from "../types";

type Props = {
  matches: LocalMatch[];
  selectedMatchId: string | null;
  onSelectMatch: (matchId: string | null) => void;
  onSend: (matchId: string, text: string) => void;
  onReact: (matchId: string, messageId: string, reaction: string) => void;
};

const activityDateFormatter = new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "short" });
const messageTimeFormatter = new Intl.DateTimeFormat("nb-NO", { hour: "2-digit", minute: "2-digit" });

function getLastActivity(match: LocalMatch): number {
  return match.messages[match.messages.length - 1]?.createdAt ?? match.matchedAt;
}

function formatActivity(timestamp: number, now: number): string {
  const elapsed = Math.max(0, now - timestamp);
  if (elapsed < 60_000) return "Nå";
  if (elapsed < 3_600_000) return `${Math.floor(elapsed / 60_000)} min`;
  if (elapsed < 86_400_000) return `${Math.floor(elapsed / 3_600_000)} t`;
  return activityDateFormatter.format(timestamp);
}

export function ChatScreen({ matches, selectedMatchId, onSelectMatch, onSend, onReact }: Props) {
  const [search, setSearch] = useState("");
  const [activityNow, setActivityNow] = useState(() => Date.now());
  const selected = matches.find((match) => match.id === selectedMatchId) ?? null;

  useEffect(() => {
    const interval = setInterval(() => setActivityNow(Date.now()), 60_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedMatchId && !selected) onSelectMatch(null);
  }, [selectedMatchId, selected, onSelectMatch]);

  const orderedMatches = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("nb-NO");
    return [...matches]
      .filter((match) => {
        if (!query) return true;
        const searchableText = match.messages
          .map((message) => message.text)
          .join(" ")
          .toLocaleLowerCase("nb-NO");
        return searchableText.includes(query);
      })
      .sort((a, b) => getLastActivity(b) - getLastActivity(a));
  }, [matches, search]);

  if (selected) {
    return (
      <Conversation
        key={selected.id}
        match={selected}
        onBack={() => onSelectMatch(null)}
        onSend={(text) => onSend(selected.id, text)}
        onReact={(messageId, reaction) => onReact(selected.id, messageId, reaction)}
      />
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.headingRow}>
        <View>
          <Text style={styles.eyebrow}>INNBOKS</Text>
          <Text style={styles.title}>Samtaler</Text>
        </View>
        <View style={styles.countBadge}>
          <Ionicons name="chatbubble-ellipses" size={14} color={colors.lilac} />
          <Text style={styles.count}>{matches.length}</Text>
        </View>
      </View>

      {matches.length > 0 ? (
        <View style={styles.searchBox}>
          <Ionicons name="search" size={17} color={colors.subtle} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Søk i meldinger"
            placeholderTextColor={colors.subtle}
            style={styles.searchInput}
            returnKeyType="search"
            clearButtonMode="while-editing"
            accessibilityLabel="Søk i meldinger"
          />
        </View>
      ) : null}

      {matches.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="chatbubble-ellipses" size={30} color={colors.lilac} />
          </View>
          <Text style={styles.emptyTitle}>Her begynner praten</Text>
          <Text style={styles.emptyBody}>Når du matcher med noen, dukker samtalen opp her. Matcher og samtaler har hver sin plass.</Text>
        </View>
      ) : orderedMatches.length === 0 ? (
        <View style={styles.noSearchResults}>
          <Ionicons name="search-outline" size={22} color={colors.subtle} />
          <Text style={styles.noSearchText}>Ingen meldinger som samsvarer med søket.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {orderedMatches.map((match) => {
            const lastMessage = match.messages[match.messages.length - 1];
            return (
              <Pressable
                key={match.id}
                onPress={() => onSelectMatch(match.id)}
                style={({ pressed }) => [styles.chatRow, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <View style={styles.avatarWrap}>
                  <ProfileAvatar uri={match.profile.imageUrl} name={match.profile.name} size={58} />
                  <View style={styles.avatarRing} />
                </View>
                <View style={styles.chatText}>
                  <View style={styles.nameLine}>
                    <Text style={styles.name}>{match.profile.name}</Text>
                    <Text style={styles.time}>{formatActivity(getLastActivity(match), activityNow)}</Text>
                  </View>
                  <Text style={styles.preview} numberOfLines={1}>
                    {lastMessage?.sender === "me" ? "Du: " : ""}{lastMessage?.text ?? "Start samtalen"}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={17} color={colors.subtle} />
              </Pressable>
            );
          })}
        </View>
      )}
      <Text style={styles.demoNote}>Lokale demosamtaler · Ikke sendt til andre</Text>
    </ScrollView>
  );
}

type ConversationProps = {
  match: LocalMatch;
  onBack: () => void;
  onSend: (text: string) => void;
  onReact: (messageId: string, reaction: string) => void;
};

function Conversation({ match, onBack, onSend, onReact }: ConversationProps) {
  const [message, setMessage] = useState("");
  const scrollRef = useRef<FlatList<ChatMessage> | null>(null);
  const shouldAutoScroll = useRef(true);
  const lastSubmittedMessage = useRef<string | null>(null);

  useEffect(() => {
    shouldAutoScroll.current = true;
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 140);
    return () => clearTimeout(timer);
  }, [match.id]);

  const submit = () => {
    const clean = message.trim();
    if (!clean || lastSubmittedMessage.current === clean) return;
    lastSubmittedMessage.current = clean;
    shouldAutoScroll.current = true;
    onSend(clean);
    setMessage("");
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  };

  return (
    <KeyboardAvoidingView
      style={styles.conversation}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <View style={styles.conversationHeader}>
        <Pressable
          onPress={onBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Tilbake til innboksen"
        >
          <Ionicons name="chevron-back" size={23} color={colors.cream} />
        </Pressable>
        <ProfileAvatar uri={match.profile.imageUrl} name={match.profile.name} size={42} />
        <View style={styles.conversationPerson}>
          <Text style={styles.conversationName}>{match.profile.name}</Text>
          <Text style={styles.demoLabel}>DEMO-SAMTALE</Text>
        </View>
        <View style={styles.headerSpark}>
          <Ionicons name="sparkles" size={16} color={colors.terracotta} />
        </View>
      </View>

      <FlatList
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messageContent}
        data={match.messages}
        keyExtractor={(item) => item.id}
        initialNumToRender={16}
        maxToRenderPerBatch={10}
        windowSize={7}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        onScroll={(event) => {
          const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
          const distanceFromBottom = contentSize.height - (contentOffset.y + layoutMeasurement.height);
          shouldAutoScroll.current = distanceFromBottom <= 120;
        }}
        scrollEventThrottle={16}
        onContentSizeChange={() => {
          if (shouldAutoScroll.current) {
            scrollRef.current?.scrollToEnd({ animated: true });
          }
        }}
        ListHeaderComponent={
          <View style={styles.matchDivider}>
            <View style={styles.dateLine} />
            <Text style={styles.dateLabel}>MATCHET MED {match.profile.name.toLocaleUpperCase("nb-NO")}</Text>
            <View style={styles.dateLine} />
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.emptyConversation}>Her kan den første meldingen sendes.</Text>
        }
        renderItem={({ item }) => {
          const liked = item.reactions?.includes("❤️") ?? false;
          return (
            <View style={[styles.messageGroup, item.sender === "me" ? styles.myMessageGroup : styles.theirMessageGroup]}>
              <View style={[styles.bubble, item.sender === "me" ? styles.myBubble : styles.theirBubble]}>
                <Text style={[styles.bubbleText, item.sender === "me" && styles.myBubbleText]}>{item.text}</Text>
                <Text style={[styles.messageTime, item.sender === "me" && styles.myMessageTime]}>{messageTimeFormatter.format(item.createdAt)}</Text>
              </View>
              <Pressable onPress={() => onReact(item.id, "❤️")} style={[styles.reactionButton, liked && styles.reactionButtonActive]} accessibilityRole="button" accessibilityLabel={liked ? "Fjern hjertereaksjon" : "Reager med hjerte"}>
                <Text style={styles.reactionText}>{liked ? "❤️ 1" : "♡"}</Text>
              </Pressable>
            </View>
          );
        }}
      />

      <View style={styles.composer}>
        <TextInput
          value={message}
          onChangeText={(value) => {
            if (value !== lastSubmittedMessage.current) {
              lastSubmittedMessage.current = null;
            }
            setMessage(value);
          }}
          placeholder="Skriv en melding"
          placeholderTextColor={colors.subtle}
          style={styles.messageInput}
          multiline
          maxLength={1000}
          textAlignVertical="center"
          blurOnSubmit={false}
          onFocus={() => {
            shouldAutoScroll.current = true;
            requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
          }}
          accessibilityLabel="Skriv en melding"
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
  content: { paddingTop: 20, paddingBottom: 28, flexGrow: 1 },
  headingRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 18 },
  eyebrow: { color: colors.lilac, fontSize: 8, fontWeight: "900", letterSpacing: 1.7, marginBottom: 4 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 44, fontWeight: "800", letterSpacing: -1.6 },
  countBadge: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 8 },
  count: { color: colors.cream, fontSize: 11, fontWeight: "800" },
  searchBox: { minHeight: 47, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, borderRadius: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, marginBottom: 13 },
  searchInput: { flex: 1, minWidth: 0, color: colors.cream, fontSize: 12, paddingVertical: 9 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 34, paddingBottom: 60 },
  emptyIcon: { width: 82, height: 82, borderRadius: 28, backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center", transform: [{ rotate: "7deg" }] },
  emptyTitle: { color: colors.cream, fontSize: 21, fontWeight: "800", marginTop: 22, letterSpacing: -0.5 },
  emptyBody: { color: colors.muted, fontSize: 12, lineHeight: 19, textAlign: "center", marginTop: 7 },
  noSearchResults: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10, paddingBottom: 45 },
  noSearchText: { color: colors.muted, fontSize: 11, textAlign: "center", lineHeight: 17 },
  list: { gap: 9 },
  chatRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 13, paddingVertical: 14, borderRadius: 21, backgroundColor: "#211B24", borderWidth: 1, borderColor: "#403541", gap: 13 },
  avatarWrap: { position: "relative" },
  avatarRing: { position: "absolute", top: -3, left: -3, right: -3, bottom: -3, borderRadius: 20, borderWidth: 1, borderColor: colors.lilac, opacity: 0.45 },
  chatText: { flex: 1, minWidth: 0 },
  nameLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 },
  name: { color: colors.cream, fontSize: 14, fontWeight: "800", letterSpacing: -0.2 },
  time: { color: colors.subtle, fontSize: 8, fontWeight: "700" },
  preview: { color: "#BEB2BC", fontSize: 11, marginTop: 6, lineHeight: 16 },
  demoNote: { color: colors.subtle, fontSize: 8, textAlign: "center", marginTop: 17 },
  pressed: { opacity: 0.76, transform: [{ scale: 0.99 }] },
  conversation: { flex: 1, minHeight: 0, paddingTop: 2 },
  conversationHeader: { height: 61, flexDirection: "row", alignItems: "center", borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line, gap: 10 },
  backButton: { width: 30, height: 44, alignItems: "center", justifyContent: "center" },
  conversationPerson: { flex: 1 },
  conversationName: { color: colors.cream, fontSize: 14, fontWeight: "800" },
  demoLabel: { color: colors.terracotta, fontSize: 7, fontWeight: "900", letterSpacing: 1.1, marginTop: 3 },
  headerSpark: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  messages: { flex: 1, minHeight: 0 },
  messageContent: { paddingTop: 15, paddingBottom: 18, gap: 10, flexGrow: 1 },
  matchDivider: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 7 },
  dateLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  dateLabel: { color: colors.subtle, fontSize: 7, fontWeight: "900", letterSpacing: 0.7 },
  emptyConversation: { color: colors.muted, fontSize: 12, lineHeight: 19, textAlign: "center", paddingVertical: 28 },
  messageGroup: { maxWidth: "84%", gap: 3 },
  myMessageGroup: { alignSelf: "flex-end", alignItems: "flex-end" },
  theirMessageGroup: { alignSelf: "flex-start", alignItems: "flex-start" },
  reactionButton: { minWidth: 27, minHeight: 22, paddingHorizontal: 7, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  reactionButtonActive: { backgroundColor: colors.terracottaSoft, borderColor: colors.terracotta },
  reactionText: { color: colors.cream, fontSize: 10, fontWeight: "700" },
  bubble: { maxWidth: "84%", paddingHorizontal: 14, paddingTop: 10, paddingBottom: 7, borderRadius: 18 },
  myBubble: { backgroundColor: colors.terracotta, alignSelf: "flex-end", borderBottomRightRadius: 6 },
  theirBubble: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line, alignSelf: "flex-start", borderBottomLeftRadius: 6 },
  bubbleText: { color: colors.cream, fontSize: 13, lineHeight: 19 },
  myBubbleText: { color: colors.ink, fontWeight: "600" },
  messageTime: { color: colors.subtle, fontSize: 7, alignSelf: "flex-end", marginTop: 3 },
  myMessageTime: { color: "rgba(33,19,23,0.62)" },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 9, paddingTop: 10, paddingBottom: Platform.OS === "ios" ? 7 : 9, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, backgroundColor: colors.background },
  messageInput: { flex: 1, minHeight: 46, maxHeight: 112, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 23, paddingHorizontal: 16, paddingVertical: 12, color: colors.cream, fontSize: 13 },
  sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center" },
  sendButtonDisabled: { opacity: 0.4 },
});
