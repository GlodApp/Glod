import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Animated,
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors, radius, typography } from "../theme/tokens";
import type { DemoProfile } from "../types";

type Props = {
  profile: DemoProfile | null;
  remaining: number;
  notice: string | null;
  onPass: (profile: DemoProfile) => void;
  onLike: (profile: DemoProfile) => void;
  onRestart: () => void;
};

type SwipeDecision = "like" | "pass";

export function DiscoverScreen({ profile, remaining, notice, onPass, onLike, onRestart }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const swipePosition = useRef(new Animated.ValueXY()).current;
  const swipeLocked = useRef(false);
  const { width, height } = useWindowDimensions();
  const cardHeight = Math.min(560, Math.max(385, height * 0.53));

  const completeSwipe = useCallback((decision: SwipeDecision) => {
    if (!profile || swipeLocked.current) return;
    swipeLocked.current = true;
    const destinationX = decision === "like" ? width + 150 : -width - 150;
    Animated.timing(swipePosition, {
      toValue: { x: destinationX, y: 18 },
      duration: 210,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) {
        swipeLocked.current = false;
        return;
      }
      if (decision === "like") onLike(profile);
      else onPass(profile);
    });
  }, [onLike, onPass, profile, swipePosition, swipeLocked, width]);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_event, gesture) =>
      Math.abs(gesture.dx) > 10 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.12,
    onMoveShouldSetPanResponderCapture: (_event, gesture) =>
      Math.abs(gesture.dx) > 10 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.12,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_event, gesture) => {
      swipePosition.setValue({ x: gesture.dx, y: gesture.dy * 0.12 });
    },
    onPanResponderRelease: (_event, gesture) => {
      // Use the actual finger start/end positions to keep direction unambiguous:
      // right (larger pageX) is LIKE; left (smaller pageX) is PASS.
      const horizontalDistance = gesture.moveX - gesture.x0;
      const rightFlick = horizontalDistance > 42 && gesture.vx > 0.75;
      const leftFlick = horizontalDistance < -42 && gesture.vx < -0.75;
      if (horizontalDistance > 96 || rightFlick) {
        completeSwipe("like");
      } else if (horizontalDistance < -96 || leftFlick) {
        completeSwipe("pass");
      } else {
        Animated.spring(swipePosition, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: true,
          friction: 7,
          tension: 62,
        }).start();
      }
    },
    onPanResponderTerminate: () => {
      Animated.spring(swipePosition, {
        toValue: { x: 0, y: 0 },
        useNativeDriver: true,
        friction: 7,
        tension: 62,
      }).start();
    },
  }), [completeSwipe, swipePosition]);

  const rotation = swipePosition.x.interpolate({
    inputRange: [-width, 0, width],
    outputRange: ["-10deg", "0deg", "10deg"],
    extrapolate: "clamp",
  });
  const likeOpacity = swipePosition.x.interpolate({
    inputRange: [0, 36, 120],
    outputRange: [0, 0.65, 1],
    extrapolate: "clamp",
  });
  const passOpacity = swipePosition.x.interpolate({
    inputRange: [-120, -36, 0],
    outputRange: [1, 0.65, 0],
    extrapolate: "clamp",
  });

  if (!profile) {
    return (
      <View style={styles.finished}>
        <View style={styles.finishedIcon}>
          <Ionicons name="sparkles-outline" size={33} color={colors.terracotta} />
        </View>
        <Text style={styles.finishedTitle}>Bunken er tom.</Text>
        <Text style={styles.finishedBody}>
          Det finnes ingen flere demo-profiler i denne bunken. Start på nytt eller endre hvem du vil møte.
        </Text>
        <Pressable onPress={onRestart} style={styles.restartButton} accessibilityRole="button">
          <Ionicons name="refresh" size={17} color={colors.ink} />
          <Text style={styles.restartText}>Start bunken på nytt</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.topLine}>
        <Text style={styles.title}>Oppdag</Text>
        <View style={styles.countBadge}>
          <Ionicons name="sparkles" size={13} color={colors.terracotta} />
          <Text style={styles.countText}>{remaining} igjen</Text>
        </View>
      </View>

      {notice ? (
        <View style={styles.notice}>
          <Ionicons name="heart-circle" size={19} color={colors.terracotta} />
          <Text style={styles.noticeText}>{notice}</Text>
        </View>
      ) : null}

      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.card,
          { height: cardHeight },
          { transform: [{ translateX: swipePosition.x }, { translateY: swipePosition.y }, { rotate: rotation }] },
        ]}
      >
        {!imageFailed ? (
          <Image
            source={{ uri: profile.imageUrl }}
            style={styles.cover}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View style={styles.imageFallback}>
            <Text style={styles.fallbackInitial}>{profile.name.slice(0, 1)}</Text>
          </View>
        )}
        <View style={styles.imageShade} />
        <View style={styles.cardTopRow}>
          <View style={styles.demoTag}>
            <View style={styles.demoDot} />
            <Text style={styles.demoLabel}>DEMO</Text>
          </View>
          <View style={styles.genderTag}>
            <Text style={styles.genderText}>{profile.gender === "woman" ? "Kvinne" : "Mann"}</Text>
          </View>
        </View>

        <Animated.View style={[styles.swipeStamp, styles.likeStamp, { opacity: likeOpacity }]}>
          <Text style={styles.likeStampText}>LIKE</Text>
        </Animated.View>
        <Animated.View style={[styles.swipeStamp, styles.passStamp, { opacity: passOpacity }]}>
          <Text style={styles.passStampText}>PASS</Text>
        </Animated.View>

        <View style={styles.profileInfo}>
          <Text style={styles.personName}>
            {profile.name}<Text style={styles.personAge}>, {profile.age}</Text>
          </Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={colors.cream} />
            <Text style={styles.personCity}>{profile.city}</Text>
          </View>
          <Text style={styles.bio}>{profile.bio}</Text>
          <View style={styles.chips}>
            {profile.interests.map((interest) => (
              <View key={interest} style={styles.chip}>
                <Text style={styles.chipText}>{interest}</Text>
              </View>
            ))}
          </View>
        </View>
      </Animated.View>

      <View style={styles.promptCard}>
        <View style={styles.promptIcon}>
          <Ionicons name="chatbubble-ellipses" size={15} color={colors.terracotta} />
        </View>
        <View style={styles.promptCopy}>
          <Text style={styles.promptLabel}>{profile.prompt}</Text>
          <Text style={styles.promptAnswer}>{profile.promptAnswer}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => completeSwipe("pass")}
          style={({ pressed }) => [styles.actionButton, styles.passButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Hopp over profil"
        >
          <Ionicons name="close" size={30} color={colors.pass} />
        </Pressable>
        <Pressable
          onPress={() => completeSwipe("like")}
          style={({ pressed }) => [styles.actionButton, styles.likeButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Lik profilen"
        >
          <Ionicons name="heart" size={25} color={colors.ink} />
        </Pressable>
      </View>
      <Text style={styles.testFootnote}>Fiktive testprofiler</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 18, paddingBottom: 20 },
  topLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 44, fontWeight: "800", letterSpacing: -1.7 },
  countBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  countText: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  notice: { flexDirection: "row", gap: 9, alignItems: "center", backgroundColor: colors.terracottaSoft, borderRadius: 13, borderWidth: 1, borderColor: colors.line, padding: 11, marginBottom: 12 },
  noticeText: { color: colors.cream, fontSize: 11, flex: 1, lineHeight: 16 },
  card: { borderRadius: 27, overflow: "hidden", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, justifyContent: "flex-end", shadowColor: "#000", shadowOpacity: 0.34, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  cover: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  imageFallback: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceRaised },
  fallbackInitial: { color: colors.terracotta, fontSize: 104, fontWeight: "800" },
  imageShade: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(12,9,12,0.13)" },
  cardTopRow: { position: "absolute", top: 15, left: 15, right: 15, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  demoTag: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 30, backgroundColor: "rgba(17,14,18,0.78)", borderWidth: 1, borderColor: "rgba(255,246,238,0.18)" },
  demoDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.terracotta },
  demoLabel: { color: colors.cream, fontSize: 8, fontWeight: "900", letterSpacing: 1.3 },
  genderTag: { backgroundColor: "rgba(17,14,18,0.72)", borderWidth: 1, borderColor: "rgba(255,246,238,0.18)", borderRadius: 20, paddingHorizontal: 11, paddingVertical: 7 },
  genderText: { color: colors.cream, fontSize: 9, fontWeight: "700" },
  swipeStamp: { position: "absolute", top: 76, borderWidth: 3, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  likeStamp: { right: 18, borderColor: colors.like, transform: [{ rotate: "10deg" }] },
  passStamp: { left: 18, borderColor: colors.pass, transform: [{ rotate: "-10deg" }] },
  likeStampText: { color: colors.like, fontSize: 21, fontWeight: "900", letterSpacing: 2 },
  passStampText: { color: colors.pass, fontSize: 21, fontWeight: "900", letterSpacing: 2 },
  profileInfo: { paddingHorizontal: 19, paddingBottom: 19, paddingTop: 86, backgroundColor: "rgba(17,14,18,0.88)" },
  personName: { color: colors.cream, fontSize: 30, lineHeight: 36, fontWeight: "800", letterSpacing: -0.9 },
  personAge: { fontWeight: "500", color: "#E6D8C6" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3 },
  personCity: { color: colors.cream, opacity: 0.82, fontSize: 12 },
  bio: { color: colors.cream, fontSize: 13, lineHeight: 20, marginTop: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 13 },
  chip: { backgroundColor: "rgba(255,246,238,0.14)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  chipText: { color: colors.cream, fontSize: 10, fontWeight: "700" },
  promptCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderRadius: 18, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, padding: 13, marginTop: 11 },
  promptIcon: { width: 29, height: 29, borderRadius: 10, backgroundColor: colors.terracottaSoft, alignItems: "center", justifyContent: "center" },
  promptCopy: { flex: 1 },
  promptLabel: { color: colors.terracotta, fontSize: 9, fontWeight: "800", letterSpacing: 0.6 },
  promptAnswer: { color: colors.cream, fontSize: 12, lineHeight: 18, marginTop: 5 },
  actions: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 20, marginTop: 16 },
  actionButton: { width: 62, height: 62, borderRadius: 31, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  passButton: { borderColor: "#644A4F", backgroundColor: colors.surfaceRaised },
  likeButton: { borderColor: colors.terracotta, backgroundColor: colors.terracotta, width: 68, height: 68, borderRadius: 34, shadowColor: colors.terracotta, shadowOpacity: 0.24, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  pressed: { transform: [{ scale: 0.93 }], opacity: 0.86 },
  testFootnote: { color: colors.subtle, fontSize: 9, textAlign: "center", marginTop: 10 },
  finished: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  finishedIcon: { width: 78, height: 78, borderRadius: 39, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", marginBottom: 22 },
  finishedTitle: { color: colors.cream, fontSize: 28, fontWeight: "800", marginTop: 8, letterSpacing: -0.7 },
  finishedBody: { color: colors.muted, fontSize: 13, lineHeight: 21, textAlign: "center", marginTop: 9 },
  restartButton: { flexDirection: "row", alignItems: "center", gap: 9, backgroundColor: colors.terracotta, borderRadius: radius.control, paddingHorizontal: 20, paddingVertical: 14, marginTop: 24 },
  restartText: { color: colors.ink, fontSize: 12, fontWeight: "800" },
});
