import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import * as Location from "expo-location";
import { colors, radius, typography } from "../theme/tokens";
import type { DemoProfile, RelationshipIntent } from "../types";
import {
  DiscoveryFilterSheet,
  type DiscoveryFilters,
} from "../components/DiscoveryFilterSheet";

type Props = {
  profiles: DemoProfile[];
  seenProfileIds: string[];
  userInterests: string[];
  isPaused: boolean;
  notice: string | null;
  onPass: (profile: DemoProfile) => void;
  onLike: (profile: DemoProfile) => void;
  onRestart: () => void;
};

type SwipeDecision = "like" | "pass";
type Coordinates = { latitude: number; longitude: number };

const relationshipIntentLabels: Record<RelationshipIntent, string> = {
  longTerm: "Seriøst forhold",
  open: "Åpen for å se hvor det går",
  friends: "Nye bekjentskaper",
  unsure: "Usikker ennå",
};

const initialFilters: DiscoveryFilters = {
  minAge: 18,
  maxAge: 99,
  maxDistanceKm: 250,
  interests: [],
};

const interestOptions = [
  ...new Set([
    "Tur", "Kaffe", "Musikk", "Matlaging", "Konserter", "Film",
    "Klatring", "Design", "Brettspill", "Teknologi", "Løping",
    "Pizza", "Spill", "Friluft", "Bøker", "Vinyl", "Reiser", "Mat",
  ]),
].sort((a, b) => a.localeCompare(b, "nb"));

function distanceBetweenKm(from: Coordinates, to: Coordinates): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const rawA =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  // Floating-point rounding can put the haversine value just outside [0, 1].
  const a = Math.max(0, Math.min(1, rawA));
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function isWithinAgeRange(age: number, filters: DiscoveryFilters): boolean {
  return age >= filters.minAge && age <= filters.maxAge;
}

export function DiscoverScreen({
  profiles,
  seenProfileIds,
  userInterests,
  isPaused,
  notice,
  onPass,
  onLike,
  onRestart,
}: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [filters, setFilters] = useState<DiscoveryFilters>(initialFilters);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [userCoordinates, setUserCoordinates] = useState<Coordinates | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const locationRequestInFlight = useRef(false);
  const swipePosition = useRef(new Animated.ValueXY()).current;
  const swipeLocked = useRef(false);
  const { width, height } = useWindowDimensions();
  const cardHeight = Math.min(560, Math.max(355, height * 0.49));

  const unseenProfiles = useMemo(
    () => profiles.filter((item) => !seenProfileIds.includes(item.id)),
    [profiles, seenProfileIds],
  );

  const distances = useMemo(() => {
    const result = new Map<string, number>();
    if (!userCoordinates) return result;
    profiles.forEach((item) => {
      if (item.coordinates) {
        result.set(item.id, distanceBetweenKm(userCoordinates, item.coordinates));
      }
    });
    return result;
  }, [profiles, userCoordinates]);

  const filteredProfiles = useMemo(() => {
    let result = unseenProfiles.filter((item) =>
      isWithinAgeRange(item.age, filters),
    );

    if (filters.interests.length > 0) {
      result = result.filter((item) =>
        item.interests.some((interest) => filters.interests.includes(interest)),
      );
    }

    if (userCoordinates) {
      result = result.filter((item) => {
        const distance = distances.get(item.id);
        return distance !== undefined && distance <= filters.maxDistanceKm;
      });
      result.sort((a, b) =>
        (distances.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
        (distances.get(b.id) ?? Number.MAX_SAFE_INTEGER),
      );
    }

    const sharedCount = (item: DemoProfile) => item.interests.filter((interest) =>
      userInterests.some((mine) => mine.toLocaleLowerCase("nb-NO") === interest.toLocaleLowerCase("nb-NO")),
    ).length;
    if (userCoordinates) {
      // Sort by distance first, then reorder only small proximity groups.
      // A pairwise "within 0.5 km" comparator is non-transitive and can produce
      // inconsistent ordering when three or more profiles are compared.
      result.sort(
        (a, b) =>
          (distances.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
          (distances.get(b.id) ?? Number.MAX_SAFE_INTEGER),
      );

      const ordered: DemoProfile[] = [];
      let start = 0;
      while (start < result.length) {
        const anchorDistance = distances.get(result[start].id) ?? Number.MAX_SAFE_INTEGER;
        let end = start + 1;
        while (
          end < result.length &&
          (distances.get(result[end].id) ?? Number.MAX_SAFE_INTEGER) - anchorDistance <= 0.5
        ) {
          end += 1;
        }
        ordered.push(...result.slice(start, end).sort((a, b) => sharedCount(b) - sharedCount(a)));
        start = end;
      }
      result = ordered;
    } else {
      result.sort((a, b) => sharedCount(b) - sharedCount(a));
    }

    return result;
  }, [distances, filters, unseenProfiles, userCoordinates, userInterests]);

  const profile = filteredProfiles[0] ?? null;
  const dailyPickId = useMemo(() => {
    if (profiles.length === 0) return null;
    const sharedCount = (item: DemoProfile) => item.interests.filter((interest) => userInterests.some((mine) => mine.toLocaleLowerCase("nb-NO") === interest.toLocaleLowerCase("nb-NO"))).length;
    const bestCount = Math.max(...profiles.map(sharedCount));
    const candidates = profiles.filter((item) => sharedCount(item) === bestCount);
    const now = new Date();
    const dayOfYear = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 86400000);
    return candidates[dayOfYear % candidates.length]?.id ?? null;
  }, [profiles, userInterests]);
  const activeFilterCount =
    (filters.minAge !== 18 || filters.maxAge !== 99 ? 1 : 0) +
    (filters.maxDistanceKm < 250 ? 1 : 0) +
    filters.interests.length;

  useEffect(() => {
    setActivePhotoIndex(0);
    swipeLocked.current = false;
    swipePosition.setValue({ x: 0, y: 0 });
  }, [profile?.id, swipePosition]);

  // A broken gallery image must not hide the next, otherwise valid image.
  useEffect(() => {
    setImageFailed(false);
  }, [profile?.id, activePhotoIndex]);

  const enableLocation = useCallback(async () => {
    if (locationRequestInFlight.current) return;
    locationRequestInFlight.current = true;
    setLocationError(null);
    setLocationLoading(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setLocationError("Posisjon ble ikke tillatt. Du kan endre dette i iPhone-innstillingene.");
        return;
      }
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = current.coords;
      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 || latitude > 90 ||
        longitude < -180 || longitude > 180
      ) {
        setLocationError("Posisjonen kunne ikke kontrolleres. Prøv igjen.");
        return;
      }
      setUserCoordinates({ latitude, longitude });
    } catch {
      setLocationError("Kunne ikke hente posisjonen. Prøv igjen når du har bedre dekning.");
    } finally {
      locationRequestInFlight.current = false;
      setLocationLoading(false);
    }
  }, []);

  const disableLocation = useCallback(() => {
    setUserCoordinates(null);
    setFilters((current) => ({ ...current, maxDistanceKm: 250 }));
    setLocationError(null);
  }, []);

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
  }, [onLike, onPass, profile, swipePosition, width]);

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
      const horizontalDistance = gesture.moveX - gesture.x0;
      const rightFlick = horizontalDistance > 42 && gesture.vx > 0.75;
      const leftFlick = horizontalDistance < -42 && gesture.vx < -0.75;
      if (horizontalDistance > 96 || rightFlick) completeSwipe("like");
      else if (horizontalDistance < -96 || leftFlick) completeSwipe("pass");
      else {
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

  const resetFilters = () => {
    setFilters(initialFilters);
    setLocationError(null);
  };

  if (isPaused) {
    return (
      <View style={styles.finished}>
        <View style={styles.finishedIcon}><Ionicons name="eye-off-outline" size={33} color={colors.lilac} /></View>
        <Text style={styles.finishedTitle}>Profilen er satt på pause.</Text>
        <Text style={styles.finishedBody}>Du vises ikke i Oppdag i denne lokale testappen. Du kan når som helst slå profilen på igjen under Profil.</Text>
      </View>
    );
  }

  if (!profile) {
    const filteredOutAll = unseenProfiles.length > 0;
    const noEligibleProfiles = profiles.length === 0;
    return (
      <View style={styles.finished}>
        <View style={styles.finishedIcon}>
          <Ionicons
            name={noEligibleProfiles ? "heart-dislike-outline" : filteredOutAll ? "options-outline" : "sparkles-outline"}
            size={33}
            color={colors.terracotta}
          />
        </View>
        <Text style={styles.finishedTitle}>
          {noEligibleProfiles
            ? "Ingen profiler tilgjengelig."
            : filteredOutAll ? "Ingen profiler i dette utvalget." : "Bunken er tom."}
        </Text>
        <Text style={styles.finishedBody}>
          {noEligibleProfiles
            ? "Ingen testprofiler passer med valgene dine akkurat nå. Du kan endre hvem du ønsker å bli kjent med under Profil, eller nullstille testdata for å tilbakestille lokale blokkeringer og rapporter."
            : filteredOutAll
              ? "Prøv å utvide avstanden, aldersspennet eller interessene dine."
              : "Du har sett alle profilene i denne testbunken. Start på nytt for å se dem igjen."}
        </Text>
        {!noEligibleProfiles ? (
          filteredOutAll ? (
            <Pressable onPress={resetFilters} style={styles.restartButton} accessibilityRole="button">
              <Ionicons name="options" size={17} color={colors.ink} />
              <Text style={styles.restartText}>Nullstill filtrene</Text>
            </Pressable>
          ) : (
            <Pressable onPress={onRestart} style={styles.restartButton} accessibilityRole="button">
              <Ionicons name="refresh" size={17} color={colors.ink} />
              <Text style={styles.restartText}>Start bunken på nytt</Text>
            </Pressable>
          )
        ) : null}
        {!noEligibleProfiles ? (
          <Pressable onPress={() => setFiltersVisible(true)} style={styles.secondaryFilterButton} accessibilityRole="button">
            <Ionicons name="options-outline" size={15} color={colors.lilac} />
            <Text style={styles.secondaryFilterText}>Endre filtre</Text>
          </Pressable>
        ) : null}
        <DiscoveryFilterSheet
          visible={filtersVisible}
          filters={filters}
          interests={interestOptions}
          hasLocation={Boolean(userCoordinates)}
          isLocationLoading={locationLoading}
          locationError={locationError}
          onClose={() => setFiltersVisible(false)}
          onChange={setFilters}
          onEnableLocation={enableLocation}
          onDisableLocation={disableLocation}
          onReset={resetFilters}
        />
      </View>
    );
  }

  const galleryImages = profile.imageUrls?.length ? profile.imageUrls : [profile.imageUrl];
  const activeImageUri = galleryImages[Math.min(activePhotoIndex, galleryImages.length - 1)];
  const showPreviousPhoto = () => setActivePhotoIndex((current) => Math.max(0, current - 1));
  const showNextPhoto = () => setActivePhotoIndex((current) => Math.min(galleryImages.length - 1, current + 1));

  const profileDistance = distances.get(profile.id);
  const distanceLabel = profileDistance !== undefined
    ? profileDistance < 1
      ? "Under 1 km unna"
      : `${Math.round(profileDistance)} km unna`
    : null;

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.topLine}>
        <View>
          <Text style={styles.eyebrow}>GLØD · OPPDAG</Text>
          <Text style={styles.title}>Oppdag</Text>
        </View>
        <View style={styles.topActions}>
          <View style={styles.countBadge}>
            <Ionicons name="sparkles" size={13} color={colors.terracotta} />
            <Text style={styles.countText}>{filteredProfiles.length} igjen</Text>
          </View>
          <Pressable
            onPress={() => setFiltersVisible(true)}
            style={[styles.filterButton, activeFilterCount > 0 && styles.filterButtonActive]}
            accessibilityRole="button"
            accessibilityLabel="Tilpass filtre"
          >
            <Ionicons name="options" size={19} color={activeFilterCount > 0 ? colors.ink : colors.cream} />
            {activeFilterCount > 0 ? (
              <View style={styles.filterCount}><Text style={styles.filterCountText}>{activeFilterCount}</Text></View>
            ) : null}
          </Pressable>
        </View>
      </View>

      <View style={styles.discoverySubline}>
        <Text style={styles.sublineText}>Et lite blikk kan være starten på noe.</Text>
        {activeFilterCount > 0 ? (
          <Pressable onPress={resetFilters} accessibilityRole="button">
            <Text style={styles.clearFilters}>Nullstill filtre</Text>
          </Pressable>
        ) : null}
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
            source={{ uri: activeImageUri }}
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
        {galleryImages.length > 1 ? (
          <>
            <View style={styles.photoProgress} pointerEvents="none">
              {galleryImages.map((_uri, index) => (
                <View key={index} style={[styles.photoProgressTrack, index === activePhotoIndex && styles.photoProgressActive]} />
              ))}
            </View>
            <View style={styles.photoNavigation}>
              <Pressable onPress={showPreviousPhoto} disabled={activePhotoIndex === 0} style={styles.photoTapZone} accessibilityRole="button" accessibilityLabel="Forrige bilde">
                <View style={styles.photoArrow}><Ionicons name="chevron-back" size={18} color={colors.cream} /></View>
              </Pressable>
              <Pressable onPress={showNextPhoto} disabled={activePhotoIndex === galleryImages.length - 1} style={[styles.photoTapZone, styles.photoTapRight]} accessibilityRole="button" accessibilityLabel="Neste bilde">
                <View style={styles.photoArrow}><Ionicons name="chevron-forward" size={18} color={colors.cream} /></View>
              </Pressable>
            </View>
            <View style={styles.photoCount}><Text style={styles.photoCountText}>{activePhotoIndex + 1} / {galleryImages.length}</Text></View>
          </>
        ) : null}
        <View style={styles.cardTopRow}>
          <View style={styles.demoTag}>
            <View style={styles.demoDot} />
            <Text style={styles.demoLabel}>DEMO</Text>
          </View>
          {profile.id === dailyPickId ? (
            <View style={styles.sharedBadge}><Ionicons name="sunny" size={10} color={colors.ink} /><Text style={styles.sharedBadgeText}>DAGENS GLØD</Text></View>
          ) : null}
          <View style={styles.cardTopRight}>
            {distanceLabel ? (
              <View style={styles.distanceTag}>
                <Ionicons name="navigate-outline" size={10} color={colors.cream} />
                <Text style={styles.distanceText}>{distanceLabel}</Text>
              </View>
            ) : null}
            <View style={styles.genderTag}>
              <Text style={styles.genderText}>{profile.gender === "woman" ? "Kvinne" : "Mann"}</Text>
            </View>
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
          {profile.relationshipIntent ? (
            <View style={styles.intentRow}>
              <Ionicons name="heart-outline" size={12} color={colors.terracotta} />
              <Text style={styles.intentText}>{relationshipIntentLabels[profile.relationshipIntent]}</Text>
            </View>
          ) : null}
          <Text style={styles.bio}>{profile.bio}</Text>
          <View style={styles.chips}>
            {profile.interests.map((interest) => (
              <View key={interest} style={styles.chip}>
                <Text style={styles.chipText}>{interest}</Text>
              </View>
            ))}
          </View>
          {(() => {
            const shared = profile.interests.filter((interest) => userInterests.some((mine) => mine.toLocaleLowerCase("nb-NO") === interest.toLocaleLowerCase("nb-NO")));
            return shared.length > 0 ? <Text style={styles.sharedHint}>Dere har {shared.length} {shared.length === 1 ? "interesse" : "interesser"} til felles: {shared.join(", ")}</Text> : null;
          })()}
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
          <Ionicons name="close" size={25} color={colors.pass} />
          <Text style={styles.actionLabel}>Pass</Text>
        </Pressable>
        <Pressable
          onPress={() => completeSwipe("like")}
          style={({ pressed }) => [styles.actionButton, styles.likeButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Lik profilen"
        >
          <Ionicons name="heart" size={23} color={colors.ink} />
          <Text style={styles.likeActionLabel}>Liker</Text>
        </Pressable>
      </View>
      <Text style={styles.testFootnote}>Fiktive testprofiler · Avstander regnes fra bysentrum</Text>

      <DiscoveryFilterSheet
        visible={filtersVisible}
        filters={filters}
        interests={interestOptions}
        hasLocation={Boolean(userCoordinates)}
        isLocationLoading={locationLoading}
        locationError={locationError}
        onClose={() => setFiltersVisible(false)}
        onChange={setFilters}
        onEnableLocation={enableLocation}
        onDisableLocation={disableLocation}
        onReset={resetFilters}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 13, paddingBottom: 18 },
  topLine: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 3 },
  eyebrow: { color: colors.terracotta, fontSize: 8, fontWeight: "900", letterSpacing: 1.8, marginBottom: 4 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 43, fontWeight: "800", letterSpacing: -1.7 },
  topActions: { flexDirection: "row", alignItems: "center", gap: 8, paddingBottom: 3 },
  countBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 8 },
  countText: { color: colors.muted, fontSize: 9, fontWeight: "700" },
  filterButton: { width: 39, height: 39, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  filterButtonActive: { backgroundColor: colors.lilac, borderColor: colors.lilac },
  filterCount: { position: "absolute", top: -4, right: -4, minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 3, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.background },
  filterCountText: { color: colors.ink, fontSize: 8, fontWeight: "900" },
  discoverySubline: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  sublineText: { color: colors.muted, fontSize: 10 },
  clearFilters: { color: colors.lilac, fontSize: 9, fontWeight: "800" },
  notice: { flexDirection: "row", gap: 9, alignItems: "center", backgroundColor: colors.terracottaSoft, borderRadius: 13, borderWidth: 1, borderColor: colors.line, padding: 11, marginBottom: 12 },
  noticeText: { color: colors.cream, fontSize: 11, flex: 1, lineHeight: 16 },
  card: { borderRadius: 27, overflow: "hidden", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, justifyContent: "flex-end", shadowColor: "#000", shadowOpacity: 0.34, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  cover: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  imageFallback: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceRaised },
  fallbackInitial: { color: colors.terracotta, fontSize: 104, fontWeight: "800" },
  imageShade: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(12,9,12,0.13)" },
  photoProgress: { position: "absolute", top: 9, left: 10, right: 10, zIndex: 4, flexDirection: "row", gap: 4 },
  photoProgressTrack: { flex: 1, height: 3, borderRadius: 2, backgroundColor: "rgba(255,246,238,0.42)" },
  photoProgressActive: { backgroundColor: colors.cream },
  photoNavigation: { ...StyleSheet.absoluteFill, zIndex: 3, flexDirection: "row" },
  photoTapZone: { width: "50%", justifyContent: "center", alignItems: "flex-start", paddingLeft: 9 },
  photoTapRight: { alignItems: "flex-end", paddingLeft: 0, paddingRight: 9 },
  photoArrow: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(17,14,18,0.42)", alignItems: "center", justifyContent: "center" },
  photoCount: { position: "absolute", top: 34, right: 13, zIndex: 4, backgroundColor: "rgba(17,14,18,0.58)", borderRadius: 12, paddingHorizontal: 8, paddingVertical: 5 },
  photoCountText: { color: colors.cream, fontSize: 8, fontWeight: "800" },
  cardTopRow: { position: "absolute", top: 14, left: 14, right: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cardTopRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  demoTag: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 30, backgroundColor: "rgba(17,14,18,0.78)", borderWidth: 1, borderColor: "rgba(255,246,238,0.18)" },
  demoDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.terracotta },
  demoLabel: { color: colors.cream, fontSize: 8, fontWeight: "900", letterSpacing: 1.3 },
  sharedBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 9, paddingVertical: 7, borderRadius: 20, backgroundColor: colors.lilac },
  sharedBadgeText: { color: colors.ink, fontSize: 7, fontWeight: "900", letterSpacing: 0.7 },
  distanceTag: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(17,14,18,0.78)", borderWidth: 1, borderColor: "rgba(255,246,238,0.18)", borderRadius: 20, paddingHorizontal: 8, paddingVertical: 7 },
  distanceText: { color: colors.cream, fontSize: 8, fontWeight: "800" },
  genderTag: { backgroundColor: "rgba(17,14,18,0.72)", borderWidth: 1, borderColor: "rgba(255,246,238,0.18)", borderRadius: 20, paddingHorizontal: 9, paddingVertical: 7 },
  genderText: { color: colors.cream, fontSize: 8, fontWeight: "700" },
  swipeStamp: { position: "absolute", top: 76, borderWidth: 3, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  likeStamp: { right: 18, borderColor: colors.like, transform: [{ rotate: "10deg" }] },
  passStamp: { left: 18, borderColor: colors.pass, transform: [{ rotate: "-10deg" }] },
  likeStampText: { color: colors.like, fontSize: 21, fontWeight: "900", letterSpacing: 2 },
  passStampText: { color: colors.pass, fontSize: 21, fontWeight: "900", letterSpacing: 2 },
  profileInfo: { paddingHorizontal: 18, paddingBottom: 17, paddingTop: 70, backgroundColor: "rgba(17,14,18,0.9)" },
  personName: { color: colors.cream, fontSize: 29, lineHeight: 35, fontWeight: "800", letterSpacing: -0.9 },
  personAge: { fontWeight: "500", color: "#E6D8C6" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3 },
  personCity: { color: colors.cream, opacity: 0.82, fontSize: 11 },
  intentRow: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 5, marginTop: 6, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, backgroundColor: "rgba(230,126,100,0.16)" },
  intentText: { color: "#F0C0B2", fontSize: 9, fontWeight: "800" },
  bio: { color: colors.cream, fontSize: 12, lineHeight: 18, marginTop: 10 },
  sharedHint: { color: "#E8C7B8", fontSize: 9, lineHeight: 14, marginTop: 8, fontWeight: "700" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 11 },
  chip: { backgroundColor: "rgba(255,246,238,0.14)", borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5 },
  chipText: { color: colors.cream, fontSize: 9, fontWeight: "700" },
  promptCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderRadius: 18, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, padding: 12, marginTop: 10 },
  promptIcon: { width: 29, height: 29, borderRadius: 10, backgroundColor: colors.terracottaSoft, alignItems: "center", justifyContent: "center" },
  promptCopy: { flex: 1 },
  promptLabel: { color: colors.terracotta, fontSize: 9, fontWeight: "800", letterSpacing: 0.6 },
  promptAnswer: { color: colors.cream, fontSize: 11, lineHeight: 17, marginTop: 4 },
  actions: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 16, marginTop: 13 },
  actionButton: { width: 76, height: 62, borderRadius: 22, alignItems: "center", justifyContent: "center", gap: 1, borderWidth: 1 },
  passButton: { borderColor: "#644A4F", backgroundColor: colors.surfaceRaised },
  likeButton: { borderColor: colors.terracotta, backgroundColor: colors.terracotta, width: 82, height: 66, borderRadius: 23, shadowColor: colors.terracotta, shadowOpacity: 0.24, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  actionLabel: { color: colors.cream, fontSize: 9, fontWeight: "800", letterSpacing: 0.2 },
  likeActionLabel: { color: colors.ink, fontSize: 9, fontWeight: "900", letterSpacing: 0.2 },
  pressed: { transform: [{ scale: 0.93 }], opacity: 0.86 },
  testFootnote: { color: colors.subtle, fontSize: 8, textAlign: "center", marginTop: 8 },
  secondaryFilterButton: { flexDirection: "row", gap: 7, alignItems: "center", padding: 12, marginTop: 17 },
  secondaryFilterText: { color: colors.lilac, fontSize: 11, fontWeight: "800" },
  finished: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  finishedIcon: { width: 78, height: 78, borderRadius: 39, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", marginBottom: 22 },
  finishedTitle: { color: colors.cream, fontSize: 25, fontWeight: "800", marginTop: 8, letterSpacing: -0.7, textAlign: "center" },
  finishedBody: { color: colors.muted, fontSize: 12, lineHeight: 20, textAlign: "center", marginTop: 9 },
  restartButton: { flexDirection: "row", alignItems: "center", gap: 9, backgroundColor: colors.terracotta, borderRadius: radius.control, paddingHorizontal: 20, paddingVertical: 14, marginTop: 24 },
  restartText: { color: colors.ink, fontSize: 11, fontWeight: "800" },
});
