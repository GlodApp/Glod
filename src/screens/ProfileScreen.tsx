import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors, radius, typography } from "../theme/tokens";
import type { Gender, LookingFor, UserProfile } from "../types";
import { ProfileFormScreen } from "./ProfileFormScreen";

type Props = {
  profile: UserProfile;
  matchCount: number;
  discoveryPaused: boolean;
  onToggleDiscoveryPaused: () => void;
  onSave: (profile: UserProfile) => void;
  onResetDemo: () => void;
  onResetEverything: () => void;
};

const genderLabels: Record<Gender, string> = {
  woman: "Kvinne",
  man: "Mann",
  nonBinary: "Ikke-binær",
  preferNotToSay: "Vil ikke oppgi",
};

const preferenceLabels: Record<LookingFor, string> = {
  women: "Kvinner",
  men: "Menn",
};

export function ProfileScreen({ profile, matchCount, discoveryPaused, onToggleDiscoveryPaused, onSave, onResetDemo, onResetEverything }: Props) {
  const [editing, setEditing] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    setPhotoFailed(false);
  }, [profile.photoUri]);

  if (editing) {
    return (
      <ProfileFormScreen
        mode="edit"
        initialProfile={profile}
        onSave={(updated) => {
          onSave(updated);
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  const confirmResetDemo = () => {
    Alert.alert(
      "Nullstill testdata?",
      "Matcher, meldinger, oppdagelseshistorikk og lokale blokkeringer/rapporter fjernes. Profilen og pauseinnstillingen beholdes.",
      [
        { text: "Avbryt", style: "cancel" },
        { text: "Nullstill", style: "destructive", onPress: onResetDemo },
      ],
    );
  };

  const confirmDelete = () => {
    Alert.alert(
      "Slett lokal profil?",
      "Profilen, matcher og meldinger slettes fra denne telefonen. Dette kan ikke angres.",
      [
        { text: "Avbryt", style: "cancel" },
        { text: "Slett alt", style: "destructive", onPress: onResetEverything },
      ],
    );
  };

  const preferences = profile.lookingFor?.map((value) => preferenceLabels[value]).join(" og ");

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.headingRow}>
        <View>
          <Text style={styles.eyebrow}>DITT GLØD-UNIVERS</Text>
          <Text style={styles.title}>Profil</Text>
        </View>
        <View style={styles.editHint}>
          <Ionicons name="sparkles" size={13} color={colors.terracotta} />
          <Text style={styles.editHintText}>Din side</Text>
        </View>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.profileHero}>
          {profile.photoUri && !photoFailed ? (
            <Image
              source={{ uri: profile.photoUri }}
              style={styles.photo}
              onError={() => setPhotoFailed(true)}
              accessibilityLabel={`Profilbilde av ${profile.name}`}
            />
          ) : (
            <View style={styles.photoFallback}>
              <Text style={styles.initial}>{profile.name.slice(0, 1).toUpperCase()}</Text>
            </View>
          )}
          <View style={styles.heroText}>
            <Text style={styles.name}>{profile.name}, {profile.age}</Text>
            <View style={styles.cityRow}>
              <Ionicons name="location-outline" size={14} color={colors.muted} />
              <Text style={styles.city}>{profile.city}</Text>
            </View>
            <View style={styles.identityPill}>
              <Ionicons name="person-outline" size={12} color={colors.terracotta} />
              <Text style={styles.identityText}>{profile.gender ? genderLabels[profile.gender] : "Ikke valgt"}</Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />
        <Text style={styles.sectionLabel}>SER ETTER</Text>
        <View style={styles.chips}>
          {(profile.lookingFor ?? []).map((value) => (
            <View key={value} style={styles.preferenceChip}>
              <Ionicons name="heart" size={11} color={colors.terracotta} />
              <Text style={styles.chipText}>{preferenceLabels[value]}</Text>
            </View>
          ))}
        </View>

        {profile.relationshipIntent ? (
          <>
            <Text style={[styles.sectionLabel, styles.bioLabel]}>RELASJONSINTENSJON</Text>
            <Text style={styles.bio}>
              {profile.relationshipIntent === "longTerm" ? "Et seriøst forhold" :
                profile.relationshipIntent === "open" ? "Åpen for mulighetene" :
                profile.relationshipIntent === "friends" ? "Nye bekjentskaper" : "Usikker ennå"}
            </Text>
          </>
        ) : null}
        {profile.lifestyle ? (
          <>
            <Text style={[styles.sectionLabel, styles.bioLabel]}>LIVSSTIL</Text>
            <View style={styles.chips}>
              {profile.lifestyle.smoking ? <View style={styles.chip}><Text style={styles.chipText}>Røyking: {profile.lifestyle.smoking === "no" ? "Nei" : profile.lifestyle.smoking === "sometimes" ? "Av og til" : "Ja"}</Text></View> : null}
              {profile.lifestyle.drinking ? <View style={styles.chip}><Text style={styles.chipText}>Alkohol: {profile.lifestyle.drinking === "no" ? "Nei" : profile.lifestyle.drinking === "sometimes" ? "Sosialt" : "Ofte"}</Text></View> : null}
              {profile.lifestyle.exercise ? <View style={styles.chip}><Text style={styles.chipText}>Trening: {profile.lifestyle.exercise === "often" ? "Ofte" : profile.lifestyle.exercise === "sometimes" ? "Av og til" : "Sjelden"}</Text></View> : null}
              {profile.lifestyle.children ? <View style={styles.chip}><Text style={styles.chipText}>Barn: {profile.lifestyle.children === "have" ? "Har barn" : profile.lifestyle.children === "want" ? "Ønsker barn" : profile.lifestyle.children === "dontWant" ? "Ønsker ikke" : "Usikker"}</Text></View> : null}
            </View>
          </>
        ) : null}

        <Text style={[styles.sectionLabel, styles.bioLabel]}>OM MEG</Text>
        <Text style={styles.bio}>{profile.bio}</Text>

        {profile.interests.length > 0 ? (
          <>
            <Text style={[styles.sectionLabel, styles.bioLabel]}>INTERESSER</Text>
            <View style={styles.chips}>
              {profile.interests.map((interest) => (
                <View key={interest} style={styles.chip}>
                  <Text style={styles.chipText}>{interest}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {profile.promptAnswer ? (
          <View style={styles.answerCard}>
            <View style={styles.promptIcon}>
              <Ionicons name="chatbubble-ellipses" size={15} color={colors.terracotta} />
            </View>
            <View style={styles.answerCopy}>
              <Text style={styles.answerLabel}>JEG BLIR GJERNE SPURT OM</Text>
              <Text style={styles.answerQuestion}>{profile.promptQuestion ?? "Hva er en helt vanlig ting som gjør dagen din litt bedre?"}</Text>
              <Text style={styles.answer}>{profile.promptAnswer}</Text>
            </View>
          </View>
        ) : null}
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <View style={styles.statIcon}><Ionicons name="heart" size={15} color={colors.terracotta} /></View>
          <Text style={styles.statValue}>{matchCount}</Text>
          <Text style={styles.statLabel}>MATCHER</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <View style={styles.statIcon}><Ionicons name="phone-portrait-outline" size={15} color={colors.lilac} /></View>
          <Text style={styles.statValue}>På enheten</Text>
          <Text style={styles.statLabel}>LAGRING</Text>
        </View>
      </View>

      <View style={styles.privacyCard}>
        <View style={styles.privacyIcon}><Ionicons name={discoveryPaused ? "eye-off-outline" : "eye-outline"} size={18} color={colors.lilac} /></View>
        <View style={styles.privacyCopy}>
          <Text style={styles.privacyTitle}>Sett profilen på pause</Text>
          <Text style={styles.privacyBody}>{discoveryPaused ? "Du er skjult fra Oppdag i denne testappen." : "Skjul profilen fra Oppdag uten å slette den."}</Text>
        </View>
        <Pressable onPress={onToggleDiscoveryPaused} style={[styles.pauseToggle, discoveryPaused && styles.pauseToggleActive]} accessibilityRole="switch" accessibilityState={{ checked: discoveryPaused }} accessibilityLabel="Sett profilen på pause">
          <View style={[styles.pauseKnob, discoveryPaused && styles.pauseKnobActive]} />
        </Pressable>
      </View>

      <Pressable onPress={() => setEditing(true)} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} accessibilityRole="button">
        <Ionicons name="create-outline" size={18} color={colors.ink} />
        <Text style={styles.primaryText}>Rediger profilen</Text>
      </Pressable>
      <View style={styles.utilityCard}>
        <Pressable onPress={confirmResetDemo} style={styles.utilityRow} accessibilityRole="button">
          <View style={styles.utilityIcon}><Ionicons name="refresh-outline" size={17} color={colors.muted} /></View>
          <Text style={styles.utilityText}>Nullstill testdata</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.subtle} />
        </Pressable>
        <View style={styles.divider} />
        <Pressable onPress={confirmDelete} style={styles.utilityRow} accessibilityRole="button">
          <View style={styles.utilityIcon}><Ionicons name="trash-outline" size={17} color={colors.pass} /></View>
          <Text style={styles.deleteText}>Slett lokal profil</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.subtle} />
        </Pressable>
      </View>
      <Text style={styles.disclaimer}>Lokal testprofil · Ikke publisert</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 20, paddingBottom: 28 },
  headingRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 18 },
  eyebrow: { color: colors.terracotta, fontSize: 8, fontWeight: "900", letterSpacing: 1.7, marginBottom: 4 },
  editHint: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 18, paddingHorizontal: 10, paddingVertical: 7, marginBottom: 5 },
  editHintText: { color: colors.muted, fontSize: 9, fontWeight: "700" },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 44, fontWeight: "800", letterSpacing: -1.6 },
  profileCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.card, padding: 17 },
  profileHero: { flexDirection: "row", alignItems: "center", gap: 15 },
  photo: { width: 104, height: 116, borderRadius: 22, backgroundColor: colors.surfaceRaised },
  photoFallback: { width: 104, height: 116, borderRadius: 22, backgroundColor: colors.surfaceRaised, alignItems: "center", justifyContent: "center" },
  initial: { color: colors.terracotta, fontSize: 43, fontWeight: "900" },
  heroText: { flex: 1, minWidth: 0 },
  name: { color: colors.cream, fontSize: 22, lineHeight: 27, fontWeight: "900", letterSpacing: -0.7 },
  cityRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
  city: { color: colors.muted, fontSize: 12 },
  identityPill: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 5, borderRadius: 15, backgroundColor: colors.terracottaSoft, paddingHorizontal: 9, paddingVertical: 6, marginTop: 11 },
  identityText: { color: colors.cream, fontSize: 9, fontWeight: "700" },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginVertical: 16 },
  sectionLabel: { color: colors.subtle, fontSize: 8, fontWeight: "900", letterSpacing: 1.35, marginBottom: 9 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  preferenceChip: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 17, backgroundColor: colors.terracottaSoft, paddingHorizontal: 10, paddingVertical: 7 },
  chip: { backgroundColor: colors.surfaceRaised, borderRadius: 17, paddingHorizontal: 10, paddingVertical: 7 },
  chipText: { color: colors.cream, fontSize: 10, fontWeight: "700" },
  bioLabel: { marginTop: 19 },
  bio: { color: colors.cream, fontSize: 13, lineHeight: 21 },
  answerCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, backgroundColor: colors.background, borderRadius: 17, padding: 13, marginTop: 19 },
  promptIcon: { width: 29, height: 29, borderRadius: 10, backgroundColor: colors.terracottaSoft, alignItems: "center", justifyContent: "center" },
  answerCopy: { flex: 1 },
  answerLabel: { color: colors.terracotta, fontSize: 8, letterSpacing: 1.1, fontWeight: "900" },
  answerQuestion: { color: colors.cream, fontSize: 13, lineHeight: 19, fontWeight: "800", marginTop: 5 },
  answer: { color: colors.muted, fontSize: 11, lineHeight: 18, marginTop: 5 },
  stats: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 20, marginTop: 11, minHeight: 84, flexDirection: "row", alignItems: "center" },
  stat: { flex: 1, alignItems: "center", gap: 3 },
  statIcon: { width: 29, height: 29, borderRadius: 10, backgroundColor: colors.surfaceRaised, alignItems: "center", justifyContent: "center" },
  statValue: { color: colors.cream, fontSize: 13, fontWeight: "800" },
  statLabel: { color: colors.subtle, fontSize: 7, fontWeight: "900", letterSpacing: 1 },
  statDivider: { width: 1, height: 42, backgroundColor: colors.line },
  privacyCard: { flexDirection: "row", alignItems: "center", gap: 11, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 18, padding: 13, marginTop: 12 },
  privacyIcon: { width: 35, height: 35, borderRadius: 12, backgroundColor: colors.surfaceRaised, alignItems: "center", justifyContent: "center" },
  privacyCopy: { flex: 1 },
  privacyTitle: { color: colors.cream, fontSize: 11, fontWeight: "800" },
  privacyBody: { color: colors.muted, fontSize: 9, lineHeight: 14, marginTop: 3 },
  pauseToggle: { width: 43, height: 25, borderRadius: 14, backgroundColor: colors.line, padding: 3, justifyContent: "center" },
  pauseToggleActive: { backgroundColor: colors.lilac },
  pauseKnob: { width: 19, height: 19, borderRadius: 10, backgroundColor: colors.cream },
  pauseKnobActive: { alignSelf: "flex-end" },
  primaryButton: { minHeight: 54, borderRadius: radius.control, backgroundColor: colors.terracotta, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, marginTop: 13 },
  primaryText: { color: colors.ink, fontSize: 13, fontWeight: "900" },
  utilityCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 18, paddingHorizontal: 13, marginTop: 11 },
  utilityRow: { minHeight: 53, flexDirection: "row", alignItems: "center", gap: 10 },
  utilityIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.surfaceRaised, alignItems: "center", justifyContent: "center" },
  utilityText: { color: colors.muted, fontSize: 11, fontWeight: "600", flex: 1 },
  deleteText: { color: colors.pass, fontSize: 11, fontWeight: "600", flex: 1 },
  disclaimer: { color: colors.subtle, fontSize: 8, textAlign: "center", marginTop: 14 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
});
