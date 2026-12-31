import React, { useMemo, useRef, useState } from "react";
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

export function DiscoverScreen({ profile, remaining, notice, onPass, onLike, onRestart }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const swipePosition = useRef(new Animated.ValueXY()).current;
  const { width, height } = useWindowDimensions();
  const cardHeight = Math.min(570, Math.max(430, height * 0.55));

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_event, gesture) =>
      Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.15,
    onMoveShouldSetPanResponderCapture: (_event, gesture) =>
      Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.15,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_event, gesture) => {
      swipePosition.setValue({ x: gesture.dx, y: gesture.dy * 0.14 });
    },
    onPanResponderRelease: (_event, gesture) => {
      const like = gesture.dx > 110 || (gesture.dx > 35 && gesture.vx > 0.85);
      const pass = gesture.dx < -110 || (gesture.dx < -35 && gesture.vx < -0.85);
      if (like || pass) {
        Animated.timing(swipePosition, {
          toValue: { x: like ? width + 140 : -width - 140, y: gesture.dy * 0.2 },
          duration: 190,
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished) {
            if (like) onLike(profile!);
            else onPass(profile!);
          }
        });
      } else {
        Animated.spring(swipePosition, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: true,
          friction: 7,
          tension: 55,
        }).start();
      }
    },
    onPanResponderTerminate: () => {
      Animated.spring(swipePosition, {
        toValue: { x: 0, y: 0 },
        useNativeDriver: true,
        friction: 7,
        tension: 55,
      }).start();
    },
  }), [onLike, onPass, profile, swipePosition, width]);

  const rotation = swipePosition.x.interpolate({
    inputRange: [-width, 0, width],
    outputRange: ["-11deg", "0deg", "11deg"],
    extrapolate: "clamp",
  });
  const likeOpacity = swipePosition.x.interpolate({
    inputRange: [0, 45, 145],
    outputRange: [0, 0.5, 1],
    extrapolate: "clamp",
  });
  const passOpacity = swipePosition.x.interpolate({
    inputRange: [-145, -45, 0],
    outputRange: [1, 0.5, 0],
    extrapolate: "clamp",
  });

  if (!profile) {
    return (
      <View style={styles.finished}>
        <View style={styles.finishedIcon}>
          <Ionicons name="sparkles-outline" size={35} color={colors.terracotta} />
        </View>
        <Text style={styles.eyebrow}>DU HAR SETT ALLE AKTUELLE PROFILER</Text>
        <Text style={styles.finishedTitle}>Det var hele bunken.</Text>
        <Text style={styles.finishedBody}>
          Vi har ikke flere demoprofiler som passer med valgene dine akkurat nå.
          Du kan starte bunken på nytt eller justere hvem du ser etter i profilen din.
        </Text>
        <Pressable onPress={onRestart} style={styles.restartButton} accessibilityRole="button">
          <Text style={styles.restartText}>Start på nytt</Text>
        </Pressable>
        <Text style={styles.testFootnote}>Fiktive testprofiler · Ingen ekte brukere</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topLine}>
        <View style={styles.headingCopy}>
          <Text style={styles.eyebrow}>MØT NOEN PÅ ORDENTLIG</Text>
          <Text style={styles.title}>Oppdag</Text>
          <Text style={styles.subtitle}>Kjemi starter med nysgjerrighet.</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countNumber}>{remaining}</Text>
          <Text style={styles.countText}>IGJEN</Text>
        </View>
      </View>

      {notice ? (
        <View style={styles.notice}>
          <Ionicons name="heart-circle" size={20} color={colors.terracotta} />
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
            <Text style={styles.demoLabel}>DEMO PROFIL</Text>
          </View>
          <View style={styles.genderTag}>
            <Text style={styles.genderText}>{profile.gender === "woman" ? "Kvinne" : "Mann"}</Text>
          </View>
        </View>

        <Animated.View style={[styles.swipeStamp, styles.likeStamp, { opacity: likeOpacity }]}>
          <Text style={styles.likeStampText}>LIKES</Text>
        </Animated.View>
        <Animated.View style={[styles.swipeStamp, styles.passStamp, { opacity: passOpacity }]}>
          <Text style={styles.passStampText}>HOPP OVER</Text>
        </Animated.View>

        <View style={styles.profileInfo}>
          <Text style={styles.personName}>{profile.name}<Text style={styles.personAge}>, {profile.age}</Text></Text>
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

      <Text style={styles.swipeHint}>SWIPE HØYRE FOR LIKE · VENSTRE FOR Å HOPPE OVER</Text>

      <View style={styles.actions}>
        <Pressable
          onPress={() => onPass(profile)}
          style={({ pressed }) => [styles.actionButton, styles.passButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Hopp over profil"
        >
          <Ionicons name="close" size={30} color={colors.cream} />
        </Pressable>
        <View style={styles.actionCaption}>
          <Text style={styles.actionCaptionText}>IKKE NÅ</Text>
        </View>
        <View style={styles.actionSpacer} />
        <View style={styles.actionCaption}>
          <Text style={styles.actionCaptionText}>INTERESSERT</Text>
        </View>
        <Pressable
          onPress={() => onLike(profile)}
          style={({ pressed }) => [styles.actionButton, styles.likeButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Lik profilen"
        >
          <Ionicons name="heart" size={25} color="#1A100D" />
        </Pressable>
      </View>

      <Text style={styles.testFootnote}>TESTMILJØ · Fiktive profiler og simulerte matcher.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 23, paddingBottom: 25 },
  topLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 17 },
  headingCopy: { flex: 1 },
  eyebrow: { color: colors.terracotta, fontSize: 9, fontWeight: "800", letterSpacing: 1.7 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 46, fontWeight: "700", letterSpacing: -1.5, marginTop: 7 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  countBadge: { minWidth: 58, height: 58, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center", marginLeft: 12 },
  countNumber: { color: colors.cream, fontSize: 19, fontWeight: "800", lineHeight: 22 },
  countText: { color: colors.subtle, fontSize: 7, fontWeight: "800", letterSpacing: 1 },
  notice: { flexDirection: "row", gap: 9, alignItems: "center", backgroundColor: colors.terracottaSoft, borderRadius: 13, borderWidth: 1, borderColor: colors.line, padding: 12, marginBottom: 13 },
  noticeText: { color: colors.cream, fontSize: 11, flex: 1, lineHeight: 16 },
  card: { borderRadius: 26, overflow: "hidden", backgroundColor: colors.surface, borderWidth: 1, borderColor: "#413832", justifyContent: "flex-end", shadowColor: "#000", shadowOpacity: 0.28, shadowRadius: 18, shadowOffset: { width: 0, height: 9 }, elevation: 7 },
  cover: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  imageFallback: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceRaised },
  fallbackInitial: { color: colors.terracotta, fontSize: 104, fontWeight: "700" },
  imageShade: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(10,8,7,0.17)" },
  cardTopRow: { position: "absolute", top: 16, left: 15, right: 15, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  demoTag: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 30, backgroundColor: "rgba(17,16,15,0.82)", borderWidth: 1, borderColor: "rgba(244,235,221,0.17)" },
  demoDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.terracotta },
  demoLabel: { color: colors.cream, fontSize: 8, fontWeight: "800", letterSpacing: 1.2 },
  genderTag: { backgroundColor: "rgba(17,16,15,0.72)", borderWidth: 1, borderColor: "rgba(244,235,221,0.15)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7 },
  genderText: { color: colors.cream, fontSize: 9, fontWeight: "700" },
  swipeStamp: { position: "absolute", top: 78, borderWidth: 3, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 7 },
  likeStamp: { left: 20, borderColor: "#8FC9A3", transform: [{ rotate: "-12deg" }] },
  passStamp: { right: 20, borderColor: "#D28A79", transform: [{ rotate: "12deg" }] },
  likeStampText: { color: "#A8E0B9", fontSize: 22, fontWeight: "900", letterSpacing: 2 },
  passStampText: { color: "#E6A291", fontSize: 17, fontWeight: "900", letterSpacing: 1.2 },
  profileInfo: { paddingHorizontal: 19, paddingBottom: 20, paddingTop: 82, backgroundColor: "rgba(17,16,15,0.84)" },
  personName: { color: colors.cream, fontSize: 30, lineHeight: 36, fontWeight: "800", letterSpacing: -0.8 },
  personAge: { fontWeight: "500", color: "#E6D8C6" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3 },
  personCity: { color: colors.cream, opacity: 0.82, fontSize: 12 },
  bio: { color: colors.cream, fontSize: 13, lineHeight: 20, marginTop: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 13 },
  chip: { backgroundColor: "rgba(244,235,221,0.13)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  chipText: { color: colors.cream, fontSize: 10, fontWeight: "600" },
  swipeHint: { color: colors.subtle, fontSize: 8, fontWeight: "800", letterSpacing: 1, textAlign: "center", marginTop: 14 },
  actions: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 14, gap: 10 },
  actionButton: { width: 58, height: 58, borderRadius: 29, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  passButton: { borderColor: colors.line, backgroundColor: colors.surfaceRaised },
  likeButton: { borderColor: colors.terracotta, backgroundColor: colors.terracotta },
  actionCaption: { width: 56, alignItems: "center" },
  actionCaptionText: { color: colors.subtle, fontSize: 7, fontWeight: "800", letterSpacing: 0.7 },
  actionSpacer: { width: 8 },
  pressed: { transform: [{ scale: 0.94 }], opacity: 0.85 },
  testFootnote: { color: colors.subtle, fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 14 },
  finished: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  finishedIcon: { width: 78, height: 78, borderRadius: 39, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", marginBottom: 26 },
  finishedTitle: { color: colors.cream, fontSize: 27, fontWeight: "700", marginTop: 12 },
  finishedBody: { color: colors.muted, fontSize: 14, lineHeight: 22, textAlign: "center", marginTop: 9 },
  restartButton: { backgroundColor: colors.terracotta, borderRadius: radius.control, paddingHorizontal: 22, paddingVertical: 15, marginTop: 26 },
  restartText: { color: "#1A100D", fontSize: 13, fontWeight: "800" },
  testFootnoteEnd: { color: colors.subtle, fontSize: 9, textAlign: "center", marginTop: 24 },
});
