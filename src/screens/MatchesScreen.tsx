import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors, radius, typography } from "../theme/tokens";
import type { LocalMatch, RelationshipIntent } from "../types";

const relationshipIntentLabels: Record<RelationshipIntent, string> = {
  longTerm: "Seriøst forhold",
  open: "Åpen for å se hvor det går",
  friends: "Nye bekjentskaper",
  unsure: "Usikker ennå",
};

type Props = {
  matches: LocalMatch[];
  userInterests: string[];
  onOpenChat: (matchId: string, starter?: string) => void;
  onBlock: (profileId: string) => void;
  onReport: (profileId: string) => void;
};

function getConversationStarters(name: string, interests: string[], shared: string[]) {
  if (shared.length > 0) {
    const topic = shared[0].toLocaleLowerCase("nb-NO");
    return [
      `Jeg så at vi begge liker ${topic} – hvordan startet interessen din?`,
      `Hvis vi skulle gjort noe med ${topic}, hva ville du valgt?`,
      "Hvilken av interessene dine kunne du snakket om i timevis?",
    ];
  }
  const topic = interests[0]?.toLocaleLowerCase("nb-NO") ?? "en perfekt fridag";
  return [
    `Hei ${name}! Hva liker du best med ${topic}?`,
    "Hva er noe fint du har opplevd i det siste?",
    "Hva er en liten ting som alltid gjør dagen din bedre?",
  ];
}

export function MatchesScreen({ matches, userInterests, onOpenChat, onBlock, onReport }: Props) {
  const [selected, setSelected] = useState<LocalMatch | null>(null);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const [detailPhotoIndex, setDetailPhotoIndex] = useState(0);
  const [detailPhotoFailed, setDetailPhotoFailed] = useState(false);

  const selectedMatch = selected
    ? matches.find((match) => match.id === selected.id) ?? null
    : null;
  const detailPhotoUris = selectedMatch
    ? (selectedMatch.profile.imageUrls?.filter((uri) => uri.trim().length > 0) ?? [])
    : [];
  const detailPhotos = detailPhotoUris.length > 0
    ? detailPhotoUris
    : selectedMatch?.profile.imageUrl.trim()
      ? [selectedMatch.profile.imageUrl]
      : [];
  const activeDetailPhoto = detailPhotos[
    Math.min(detailPhotoIndex, Math.max(0, detailPhotos.length - 1))
  ];

  useEffect(() => {
    if (selected && !selectedMatch) {
      setSelected(null);
      setDetailPhotoIndex(0);
      setDetailPhotoFailed(false);
    }
  }, [selected, selectedMatch]);

  useEffect(() => {
    setDetailPhotoIndex(0);
    setDetailPhotoFailed(false);
  }, [selected?.id]);

  useEffect(() => {
    setDetailPhotoFailed(false);
  }, [detailPhotoIndex]);

  const closeDetails = () => {
    setSelected(null);
    setDetailPhotoIndex(0);
    setDetailPhotoFailed(false);
  };
  const showPreviousDetailPhoto = () => {
    setDetailPhotoIndex((current) => Math.max(0, current - 1));
  };
  const showNextDetailPhoto = () => {
    setDetailPhotoIndex((current) => Math.min(detailPhotos.length - 1, current + 1));
  };
  const startConversation = () => {
    if (!selected) return;
    const matchId = selected.id;
    setSelected(null);
    onOpenChat(matchId);
  };

  const reportSelected = () => {
    if (!selected) return;
    const target = selected;
    Alert.alert("Rapporter profil?", "Rapporten lagres bare lokalt i testappen. Profilen skjules fra Oppdag og fjernes fra Matcher og Chat på denne enheten. Ingen modereringsteam mottar rapporten ennå.", [
      { text: "Avbryt", style: "cancel" },
      { text: "Rapporter", style: "destructive", onPress: () => {
        onReport(target.id);
        setSelected(null);
        Alert.alert("Profil skjult", "Profilen vises ikke lenger i Oppdag, Matcher eller Chat på denne enheten.");
      } },
    ]);
  };

  const blockSelected = () => {
    if (!selected) return;
    const target = selected;
    Alert.alert("Blokker profil?", "Du fjerner " + target.profile.name + " fra matcher og testoppdagelsen på denne enheten.", [
      { text: "Avbryt", style: "cancel" },
      { text: "Blokker", style: "destructive", onPress: () => {
        onBlock(target.id);
        setSelected(null);
      } },
    ]);
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headingRow}>
          <View>
            <Text style={styles.eyebrow}>GJENSIDIG INTERESSE</Text>
            <Text style={styles.title}>Matcher</Text>
          </View>
          <View style={styles.countBadge}>
            <Ionicons name="heart" size={13} color={colors.terracotta} />
            <Text style={styles.count}>{matches.length}</Text>
          </View>
        </View>

        {matches.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="heart" size={31} color={colors.terracotta} />
            </View>
            <Text style={styles.emptyTitle}>Historien starter med et hei.</Text>
            <Text style={styles.emptyBody}>Når du liker en profil i Oppdag, havner gjensidige matcher her. Trykk på et kort for å bli litt bedre kjent før du åpner samtalen.</Text>
          </View>
        ) : (
          <>
            <View style={styles.introCard}>
              <View style={styles.introIcon}>
                <Ionicons name="sparkles" size={17} color={colors.lilac} />
              </View>
              <View style={styles.introCopy}>
                <Text style={styles.introTitle}>Ditt lille galleri</Text>
                <Text style={styles.introBody}>Se hvem du har fått kontakt med. Åpne et kort for å lese mer.</Text>
              </View>
              <View style={styles.introCount}>
                <Text style={styles.introCountNumber}>{matches.length}</Text>
                <Text style={styles.introCountLabel}>GNISTER</Text>
              </View>
            </View>

            <View style={styles.grid}>
              {matches.map((match) => {
                const hasFailed = failedImages.includes(match.id);
                return (
                  <Pressable
                    key={match.id}
                    onPress={() => setSelected(match)}
                    style={({ pressed }) => [styles.matchCard, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={`Se matchen med ${match.profile.name}`}
                  >
                    <View style={styles.photoWrap}>
                      {hasFailed ? (
                        <View style={styles.photoFallback}>
                          <Text style={styles.fallbackInitial}>{match.profile.name.slice(0, 1)}</Text>
                        </View>
                      ) : (
                        <Image
                          source={{ uri: match.profile.imageUrl }}
                          style={styles.photo}
                          resizeMode="cover"
                          onError={() => setFailedImages((current) =>
                            current.includes(match.id) ? current : [...current, match.id],
                          )}
                        />
                      )}
                      <View style={styles.photoShade} />
                      <View style={styles.matchPill}>
                        <Ionicons name="heart" size={8} color={colors.ink} />
                        <Text style={styles.matchPillText}>MATCH</Text>
                      </View>
                      <View style={styles.cardTitleBlock}>
                        <Text style={styles.name}>{match.profile.name}, {match.profile.age}</Text>
                        <View style={styles.cityRow}>
                          <Ionicons name="location-outline" size={11} color={colors.cream} />
                          <Text style={styles.city}>{match.profile.city}</Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.cardFooter}>
                      <View style={styles.interestRow}>
                        {match.profile.interests.slice(0, 2).map((interest) => (
                          <Text key={interest} style={styles.interest}>{interest}</Text>
                        ))}
                      </View>
                      <Ionicons name="arrow-up-right-box" size={16} color={colors.lilac} />
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.demoNote}>Fiktive testmatcher · Ingen andre brukere er tilkoblet</Text>
          </>
        )}
      </ScrollView>

      <Modal
        visible={selected !== null}
        transparent
        animationType="fade"
        presentationStyle="overFullScreen"
        onRequestClose={closeDetails}
      >
        {selectedMatch ? (
          <View style={styles.modalBackdrop}>
            <Pressable style={styles.modalDismiss} onPress={closeDetails} accessibilityLabel="Lukk profil" />
            <View style={styles.detailSheet}>
              <View style={styles.detailHandle} />
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.detailContent}>
                <View style={styles.detailHero}>
                  {activeDetailPhoto && !detailPhotoFailed ? (
                    <Image
                      key={activeDetailPhoto}
                      source={{ uri: activeDetailPhoto }}
                      style={styles.detailPhoto}
                      resizeMode="cover"
                      onError={() => setDetailPhotoFailed(true)}
                      accessibilityLabel={`Bilde ${detailPhotoIndex + 1} av ${detailPhotos.length} av ${selectedMatch.profile.name}`}
                    />
                  ) : (
                    <View style={styles.photoFallback}>
                      <Text style={styles.fallbackInitial}>{selectedMatch.profile.name.slice(0, 1)}</Text>
                    </View>
                  )}
                  <View style={styles.detailShade} />
                  {detailPhotos.length > 1 ? (
                    <>
                      <View style={styles.detailPhotoProgress} pointerEvents="none">
                        {detailPhotos.map((uri, index) => (
                          <View
                            key={uri + index}
                            style={[
                              styles.detailPhotoProgressTrack,
                              index === detailPhotoIndex && styles.detailPhotoProgressActive,
                            ]}
                          />
                        ))}
                      </View>
                      <Pressable
                        onPress={showPreviousDetailPhoto}
                        disabled={detailPhotoIndex === 0}
                        style={[styles.detailPhotoArrow, styles.detailPhotoArrowLeft, detailPhotoIndex === 0 && styles.detailPhotoArrowDisabled]}
                        accessibilityRole="button"
                        accessibilityLabel="Forrige bilde"
                        accessibilityState={{ disabled: detailPhotoIndex === 0 }}
                      >
                        <Ionicons name="chevron-back" size={19} color={colors.cream} />
                      </Pressable>
                      <Pressable
                        onPress={showNextDetailPhoto}
                        disabled={detailPhotoIndex >= detailPhotos.length - 1}
                        style={[styles.detailPhotoArrow, styles.detailPhotoArrowRight, detailPhotoIndex >= detailPhotos.length - 1 && styles.detailPhotoArrowDisabled]}
                        accessibilityRole="button"
                        accessibilityLabel="Neste bilde"
                        accessibilityState={{ disabled: detailPhotoIndex >= detailPhotos.length - 1 }}
                      >
                        <Ionicons name="chevron-forward" size={19} color={colors.cream} />
                      </Pressable>
                      <View style={styles.detailPhotoCount} accessibilityLiveRegion="polite">
                        <Text style={styles.detailPhotoCountText}>{detailPhotoIndex + 1} / {detailPhotos.length}</Text>
                      </View>
                    </>
                  ) : null}
                  <Pressable onPress={closeDetails} style={styles.detailClose} accessibilityRole="button" accessibilityLabel="Lukk">
                    <Ionicons name="close" size={21} color={colors.cream} />
                  </Pressable>
                  <View style={styles.detailHeroText}>
                    <Text style={styles.detailName}>{selectedMatch.profile.name}, {selectedMatch.profile.age}</Text>
                    <View style={styles.cityRow}>
                      <Ionicons name="location-outline" size={13} color={colors.cream} />
                      <Text style={styles.city}>{selectedMatch.profile.city}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.detailBody}>
                  <View style={styles.detailMatchBadge}>
                    <Ionicons name="heart" size={12} color={colors.terracotta} />
                    <Text style={styles.detailMatchText}>Dere har matchet</Text>
                  </View>
                  <Text style={styles.detailSection}>LITT OM {selectedMatch.profile.name.toLocaleUpperCase("nb-NO")}</Text>
                  <Text style={styles.detailBio}>{selectedMatch.profile.bio}</Text>

                  {selectedMatch.profile.relationshipIntent ? (
                    <>
                      <Text style={[styles.detailSection, styles.detailSectionSpace]}>RELASJONSINTENSJON</Text>
                      <View style={styles.detailIntent}>
                        <Ionicons name="heart-outline" size={13} color={colors.terracotta} />
                        <Text style={styles.detailIntentText}>
                          {relationshipIntentLabels[selectedMatch.profile.relationshipIntent]}
                        </Text>
                      </View>
                    </>
                  ) : null}

                  <Text style={[styles.detailSection, styles.detailSectionSpace]}>INTERESSER</Text>
                  <View style={styles.detailInterests}>
                    {selectedMatch.profile.interests.map((interest) => (
                      <View key={interest} style={styles.detailInterest}>
                        <Text style={styles.detailInterestText}>{interest}</Text>
                      </View>
                    ))}
                  </View>

                  {(() => {
                    const sharedInterests = selectedMatch.profile.interests.filter((interest) =>
                      userInterests.some((mine) => mine.toLocaleLowerCase("nb-NO") === interest.toLocaleLowerCase("nb-NO")),
                    );
                    const starters = getConversationStarters(selectedMatch.profile.name, selectedMatch.profile.interests, sharedInterests);
                    return (
                      <>
                        <View style={styles.sharedCard}>
                          <View style={styles.sharedHeading}>
                            <Ionicons name="sparkles" size={14} color={colors.lilac} />
                            <Text style={styles.sharedTitle}>DETTE HAR DERE TIL FELLES</Text>
                          </View>
                          {sharedInterests.length > 0 ? (
                            <View style={styles.detailInterests}>
                              {sharedInterests.map((interest) => (
                                <View key={interest} style={styles.sharedInterest}>
                                  <Ionicons name="heart" size={10} color={colors.terracotta} />
                                  <Text style={styles.detailInterestText}>{interest}</Text>
                                </View>
                              ))}
                            </View>
                          ) : (
                            <Text style={styles.sharedEmpty}>Dere har kanskje ulike interesser – det kan også være en fin måte å lære noe nytt på.</Text>
                          )}
                        </View>
                        <Text style={[styles.detailSection, styles.detailSectionSpace]}>EN GOD START PÅ SAMTALEN</Text>
                        <View style={styles.starterList}>
                          {starters.map((starter) => (
                            <Pressable key={starter} onPress={() => {
                              const matchId = selectedMatch.id;
                              setSelected(null);
                              onOpenChat(matchId, starter);
                            }} style={({ pressed }) => [styles.starterButton, pressed && styles.pressed]} accessibilityRole="button">
                              <Text style={styles.starterText}>{starter}</Text>
                              <Ionicons name="arrow-up-right-box" size={16} color={colors.terracotta} />
                            </Pressable>
                          ))}
                        </View>
                      </>
                    );
                  })()}

                  <View style={styles.promptCard}>
                    <View style={styles.promptIcon}>
                      <Ionicons name="chatbubble-ellipses" size={15} color={colors.terracotta} />
                    </View>
                    <View style={styles.promptCopy}>
                      <Text style={styles.promptQuestion}>{selectedMatch.profile.prompt}</Text>
                      <Text style={styles.promptAnswer}>{selectedMatch.profile.promptAnswer}</Text>
                    </View>
                  </View>

                  <Pressable onPress={startConversation} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} accessibilityRole="button">
                    <Ionicons name="chatbubble-ellipses" size={17} color={colors.ink} />
                    <Text style={styles.primaryButtonText}>Start samtale</Text>
                    <Ionicons name="arrow-forward" size={17} color={colors.ink} />
                  </Pressable>
                  <View style={styles.safetyActions}>
                    <Pressable onPress={reportSelected} style={styles.safetyButton} accessibilityRole="button">
                      <Ionicons name="flag-outline" size={14} color={colors.muted} />
                      <Text style={styles.safetyButtonText}>Rapporter</Text>
                    </Pressable>
                    <Pressable onPress={blockSelected} style={styles.safetyButton} accessibilityRole="button">
                      <Ionicons name="ban-outline" size={14} color={colors.pass} />
                      <Text style={[styles.safetyButtonText, { color: colors.pass }]}>Blokker</Text>
                    </Pressable>
                  </View>
                  <Text style={styles.detailDemoNote}>Testprofil · Lokal samtale</Text>
                </View>
              </ScrollView>
            </View>
          </View>
        ) : null}
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 20, paddingBottom: 30, flexGrow: 1 },
  headingRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 17 },
  eyebrow: { color: colors.terracotta, fontSize: 8, fontWeight: "900", letterSpacing: 1.6, marginBottom: 4 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 44, fontWeight: "800", letterSpacing: -1.6 },
  countBadge: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 8 },
  count: { color: colors.cream, fontSize: 11, fontWeight: "800" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, paddingBottom: 55 },
  emptyIcon: { width: 82, height: 82, borderRadius: 28, backgroundColor: colors.terracottaSoft, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center", transform: [{ rotate: "-7deg" }] },
  emptyTitle: { color: colors.cream, fontSize: 20, fontWeight: "800", marginTop: 22, letterSpacing: -0.5, textAlign: "center" },
  emptyBody: { color: colors.muted, fontSize: 12, lineHeight: 20, textAlign: "center", marginTop: 8 },
  introCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 19, padding: 12, marginBottom: 14 },
  introIcon: { width: 35, height: 35, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceRaised },
  introCopy: { flex: 1 },
  introTitle: { color: colors.cream, fontSize: 11, fontWeight: "800" },
  introBody: { color: colors.muted, fontSize: 9, lineHeight: 14, marginTop: 3 },
  introCount: { alignItems: "center", paddingHorizontal: 9, borderLeftWidth: 1, borderLeftColor: colors.line },
  introCountNumber: { color: colors.lilac, fontSize: 19, fontWeight: "900" },
  introCountLabel: { color: colors.subtle, fontSize: 6, fontWeight: "900", letterSpacing: 0.8, marginTop: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  matchCard: { width: "48.3%", borderRadius: 20, overflow: "hidden", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  photoWrap: { height: 205, position: "relative", justifyContent: "flex-end", backgroundColor: colors.surfaceRaised },
  photo: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  photoFallback: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  fallbackInitial: { color: colors.terracotta, fontSize: 60, fontWeight: "900" },
  photoShade: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(9,7,10,0.28)" },
  matchPill: { position: "absolute", top: 10, left: 10, flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 5, backgroundColor: colors.terracotta },
  matchPillText: { color: colors.ink, fontSize: 7, fontWeight: "900", letterSpacing: 0.8 },
  cardTitleBlock: { padding: 11 },
  name: { color: colors.cream, fontSize: 14, lineHeight: 18, fontWeight: "900" },
  cityRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  city: { color: colors.cream, fontSize: 9, opacity: 0.88 },
  cardFooter: { minHeight: 42, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 3, paddingHorizontal: 9 },
  interestRow: { flexDirection: "row", flexWrap: "wrap", gap: 4, flex: 1 },
  interest: { color: colors.muted, fontSize: 8, backgroundColor: colors.surfaceRaised, paddingHorizontal: 6, paddingVertical: 4, borderRadius: 8, overflow: "hidden" },
  demoNote: { color: colors.subtle, fontSize: 8, textAlign: "center", marginTop: 18 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(4,3,5,0.76)" },
  modalDismiss: { flex: 1 },
  detailSheet: { maxHeight: "90%", backgroundColor: colors.background, borderTopLeftRadius: 29, borderTopRightRadius: 29, overflow: "hidden", borderWidth: 1, borderColor: colors.line },
  detailHandle: { width: 37, height: 4, borderRadius: 3, backgroundColor: colors.subtle, opacity: 0.65, alignSelf: "center", marginTop: 10, marginBottom: 8 },
  detailContent: { paddingBottom: 24 },
  detailHero: { height: 250, marginHorizontal: 13, borderRadius: 21, overflow: "hidden", justifyContent: "flex-end", backgroundColor: colors.surfaceRaised },
  detailPhoto: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  detailShade: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(10,7,11,0.35)" },
  detailPhotoProgress: { position: "absolute", top: 10, left: 11, right: 58, zIndex: 2, flexDirection: "row", gap: 4 },
  detailPhotoProgressTrack: { flex: 1, height: 3, borderRadius: 2, backgroundColor: "rgba(255,246,238,0.45)" },
  detailPhotoProgressActive: { backgroundColor: colors.cream },
  detailPhotoArrow: { position: "absolute", top: "45%", zIndex: 3, width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(16,14,18,0.68)", alignItems: "center", justifyContent: "center" },
  detailPhotoArrowLeft: { left: 9 },
  detailPhotoArrowRight: { right: 9 },
  detailPhotoArrowDisabled: { opacity: 0.35 },
  detailPhotoCount: { position: "absolute", top: 24, right: 12, zIndex: 3, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 5, backgroundColor: "rgba(16,14,18,0.68)" },
  detailPhotoCountText: { color: colors.cream, fontSize: 8, fontWeight: "800" },
  detailClose: { position: "absolute", top: 12, right: 12, zIndex: 4, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(16,14,18,0.78)", alignItems: "center", justifyContent: "center" },
  detailHeroText: { paddingHorizontal: 17, paddingBottom: 17 },
  detailName: { color: colors.cream, fontSize: 27, fontWeight: "900", letterSpacing: -0.7 },
  detailBody: { paddingHorizontal: 20, paddingTop: 16 },
  detailMatchBadge: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 6, backgroundColor: colors.terracottaSoft, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, marginBottom: 17 },
  detailMatchText: { color: colors.cream, fontSize: 9, fontWeight: "800" },
  detailSection: { color: colors.subtle, fontSize: 8, letterSpacing: 1.25, fontWeight: "900", marginBottom: 8 },
  detailBio: { color: colors.cream, fontSize: 12, lineHeight: 20 },
  detailIntent: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 7, backgroundColor: colors.terracottaSoft, borderRadius: 15, paddingHorizontal: 11, paddingVertical: 8 },
  detailIntentText: { color: colors.cream, fontSize: 10, fontWeight: "800" },
  detailSectionSpace: { marginTop: 20 },
  detailInterests: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  detailInterest: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 16, backgroundColor: colors.surfaceRaised },
  detailInterestText: { color: colors.cream, fontSize: 9, fontWeight: "700" },
  sharedCard: { borderRadius: 17, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, padding: 12, marginTop: 20 },
  sharedHeading: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 10 },
  sharedTitle: { color: colors.lilac, fontSize: 8, letterSpacing: 1.1, fontWeight: "900" },
  sharedInterest: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 9, paddingVertical: 7, borderRadius: 15, backgroundColor: colors.terracottaSoft },
  sharedEmpty: { color: colors.muted, fontSize: 10, lineHeight: 16 },
  starterList: { gap: 7 },
  starterButton: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 9, borderRadius: 13, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: 11, paddingVertical: 9 },
  starterText: { flex: 1, color: colors.cream, fontSize: 10, lineHeight: 15 },
  promptCard: { flexDirection: "row", gap: 10, borderRadius: 17, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, padding: 12, marginTop: 20 },
  promptIcon: { width: 29, height: 29, borderRadius: 10, backgroundColor: colors.terracottaSoft, alignItems: "center", justifyContent: "center" },
  promptCopy: { flex: 1 },
  promptQuestion: { color: colors.terracotta, fontSize: 9, fontWeight: "800" },
  promptAnswer: { color: colors.cream, fontSize: 11, lineHeight: 17, marginTop: 4 },
  primaryButton: { minHeight: 53, borderRadius: radius.control, backgroundColor: colors.terracotta, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, marginTop: 19 },
  primaryButtonText: { color: colors.ink, fontSize: 12, fontWeight: "900" },
  safetyActions: { flexDirection: "row", justifyContent: "center", gap: 20, marginTop: 13 },
  safetyButton: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 8, paddingHorizontal: 10 },
  safetyButtonText: { color: colors.muted, fontSize: 9, fontWeight: "700" },
  detailDemoNote: { color: colors.subtle, fontSize: 8, textAlign: "center", marginTop: 10 },
});
