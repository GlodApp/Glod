import React, { useMemo, useRef, useState } from "react";
import {
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors } from "../theme/tokens";

export type DiscoveryFilters = {
  minAge: number;
  maxAge: number;
  maxDistanceKm: number;
  interests: string[];
};

type Props = {
  visible: boolean;
  filters: DiscoveryFilters;
  interests: string[];
  hasLocation: boolean;
  isLocationLoading: boolean;
  locationError: string | null;
  onClose: () => void;
  onChange: (filters: DiscoveryFilters) => void;
  onEnableLocation: () => void;
  onReset: () => void;
};

type SliderProps = {
  value: number;
  minimumValue: number;
  maximumValue: number;
  step?: number;
  onValueChange: (value: number) => void;
  accessibilityLabel: string;
};

function PrecisionSlider({
  value,
  minimumValue,
  maximumValue,
  step = 1,
  onValueChange,
  accessibilityLabel,
}: SliderProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const trackRef = useRef<View>(null);
  const latestValue = useRef(value);
  latestValue.current = value;

  const clamp = (next: number) => {
    const stepped = minimumValue + Math.round((next - minimumValue) / step) * step;
    return Math.max(minimumValue, Math.min(maximumValue, stepped));
  };

  const updateFromX = (x: number) => {
    if (trackWidth <= 0) return;
    const ratio = Math.max(0, Math.min(1, x / trackWidth));
    const next = clamp(minimumValue + ratio * (maximumValue - minimumValue));
    latestValue.current = next;
    onValueChange(next);
  };

  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (event) => updateFromX(event.nativeEvent.locationX),
    onPanResponderMove: (event, gesture) => {
      // locationX is relative to the original touch target and remains stable
      // while dragging the thumb; dx makes the control track finger movement.
      const startX = event.nativeEvent.locationX;
      updateFromX(startX + gesture.dx);
    },
    onPanResponderRelease: () => undefined,
  // The handler reads current dimensions and callbacks through refs below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [trackWidth, minimumValue, maximumValue, step, onValueChange]);

  const ratio = (value - minimumValue) / (maximumValue - minimumValue || 1);
  const thumbPosition = Math.max(0, Math.min(1, ratio)) * trackWidth;

  return (
    <View
      ref={trackRef}
      style={styles.sliderTouchArea}
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={(event) => updateFromX(event.nativeEvent.locationX)}
      onResponderMove={(event) => updateFromX(event.nativeEvent.locationX)}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: minimumValue, max: maximumValue, now: value }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) => {
        const delta = event.nativeEvent.actionName === "increment" ? step : -step;
        onValueChange(clamp(value + delta));
      }}
    >
      <View style={styles.sliderTrack}>
        <View style={[styles.sliderFill, { width: thumbPosition }]} />
      </View>
      <View style={[styles.sliderThumb, { left: Math.max(0, Math.min(trackWidth - 24, thumbPosition - 12)) }]} />
    </View>
  );
}

export function DiscoveryFilterSheet({
  visible,
  filters,
  interests,
  hasLocation,
  isLocationLoading,
  locationError,
  onClose,
  onChange,
  onEnableLocation,
  onReset,
}: Props) {
  const toggleInterest = (interest: string) => {
    const selected = filters.interests.includes(interest);
    onChange({
      ...filters,
      interests: selected
        ? filters.interests.filter((item) => item !== interest)
        : [...filters.interests, interest],
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.dismissArea} onPress={onClose} accessibilityLabel="Lukk filtre" />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>FINN DIN TYPE</Text>
              <Text style={styles.title}>Tilpass oppdagelsen</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeButton} accessibilityRole="button" accessibilityLabel="Lukk">
              <Ionicons name="close" size={22} color={colors.cream} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>ALDERSSPENN</Text>
              <View style={styles.valueBadge}>
                <Text style={styles.valueBadgeText}>{filters.minAge}–{filters.maxAge} år</Text>
              </View>
            </View>
            <View style={styles.sliderGroup}>
              <View style={styles.sliderLabelRow}>
                <Text style={styles.sliderLabel}>Fra</Text>
                <Text style={styles.sliderValue}>{filters.minAge} år</Text>
              </View>
              <PrecisionSlider
                value={filters.minAge}
                minimumValue={18}
                maximumValue={filters.maxAge}
                onValueChange={(minAge) => onChange({ ...filters, minAge })}
                accessibilityLabel="Laveste alder"
              />
              <View style={styles.sliderScale}>
                <Text style={styles.scaleText}>18 år</Text>
                <Text style={styles.scaleText}>{filters.maxAge} år</Text>
              </View>

              <View style={[styles.sliderLabelRow, styles.secondSlider]}>
                <Text style={styles.sliderLabel}>Til</Text>
                <Text style={styles.sliderValue}>{filters.maxAge} år</Text>
              </View>
              <PrecisionSlider
                value={filters.maxAge}
                minimumValue={filters.minAge}
                maximumValue={99}
                onValueChange={(maxAge) => onChange({ ...filters, maxAge })}
                accessibilityLabel="Høyeste alder"
              />
              <View style={styles.sliderScale}>
                <Text style={styles.scaleText}>{filters.minAge} år</Text>
                <Text style={styles.scaleText}>99 år</Text>
              </View>
            </View>
            <Text style={styles.helper}>Velg nøyaktig hvilket aldersspenn du ønsker – fra 18 til 99 år.</Text>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>MAKS AVSTAND</Text>
              <View style={styles.valueBadge}>
                <Text style={styles.valueBadgeText}>{filters.maxDistanceKm} km</Text>
              </View>
            </View>
            {hasLocation ? (
              <>
                <PrecisionSlider
                  value={filters.maxDistanceKm}
                  minimumValue={0}
                  maximumValue={250}
                  onValueChange={(maxDistanceKm) => onChange({ ...filters, maxDistanceKm })}
                  accessibilityLabel="Maksimal avstand i kilometer"
                />
                <View style={styles.sliderScale}>
                  <Text style={styles.scaleText}>0 km</Text>
                  <Text style={styles.scaleText}>250 km</Text>
                </View>
                <Text style={styles.helper}>Profiler utenfor radiusen skjules. 0 km viser profiler på samme punkt.</Text>
              </>
            ) : (
              <View style={styles.locationCard}>
                <View style={styles.locationIcon}>
                  <Ionicons name="navigate" size={19} color={colors.lilac} />
                </View>
                <View style={styles.locationCopy}>
                  <Text style={styles.locationTitle}>Aktiver avstand</Text>
                  <Text style={styles.locationBody}>Tillat posisjon mens appen er i bruk for å beregne avstanden til profilene.</Text>
                </View>
                <Pressable onPress={onEnableLocation} disabled={isLocationLoading} style={[styles.locationButton, isLocationLoading && styles.disabled]} accessibilityRole="button">
                  <Text style={styles.locationButtonText}>{isLocationLoading ? "HENTER…" : "AKTIVER"}</Text>
                </Pressable>
              </View>
            )}
            {locationError ? <Text style={styles.errorText}>{locationError}</Text> : null}
            {hasLocation ? <Text style={styles.helper}>Avstand regnes fra din posisjon. Testprofilenes posisjoner er omtrentlige bysentrum.</Text> : null}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>FELLES INTERESSER</Text>
              <Text style={styles.sectionMeta}>{filters.interests.length ? filters.interests.length + " VALGT" : "VALGFRITT"}</Text>
            </View>
            <View style={styles.options}>
              {interests.map((interest) => {
                const selected = filters.interests.includes(interest);
                return (
                  <Pressable key={interest} onPress={() => toggleInterest(interest)} style={[styles.pill, selected && styles.pillSelected]} accessibilityRole="button" accessibilityState={{ selected }}>
                    <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{interest}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.helper}>Velger du interesser, vises profiler som deler minst én av dem.</Text>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable onPress={onReset} style={styles.resetButton} accessibilityRole="button">
              <Text style={styles.resetText}>Nullstill</Text>
            </Pressable>
            <Pressable onPress={onClose} style={styles.doneButton} accessibilityRole="button">
              <Text style={styles.doneText}>Vis profiler</Text>
              <Ionicons name="arrow-forward" size={17} color={colors.ink} />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(5,3,7,0.68)" },
  dismissArea: { flex: 1 },
  sheet: { maxHeight: "88%", backgroundColor: colors.background, borderTopLeftRadius: 29, borderTopRightRadius: 29, borderWidth: 1, borderColor: colors.line, paddingTop: 9, paddingHorizontal: 21, paddingBottom: 17 },
  handle: { width: 37, height: 4, borderRadius: 3, backgroundColor: colors.subtle, opacity: 0.65, alignSelf: "center", marginBottom: 17 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 17 },
  eyebrow: { color: colors.terracotta, fontSize: 8, fontWeight: "900", letterSpacing: 1.7 },
  title: { color: colors.cream, fontSize: 23, lineHeight: 29, fontWeight: "800", letterSpacing: -0.7, marginTop: 5 },
  closeButton: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceRaised },
  scrollContent: { paddingBottom: 16 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 9 },
  sectionTitle: { color: colors.cream, fontSize: 9, fontWeight: "900", letterSpacing: 1.25 },
  sectionMeta: { color: colors.subtle, fontSize: 7, fontWeight: "900", letterSpacing: 1 },
  valueBadge: { backgroundColor: colors.terracottaSoft, borderRadius: 13, paddingHorizontal: 10, paddingVertical: 6 },
  valueBadgeText: { color: colors.terracotta, fontSize: 11, fontWeight: "900" },
  sliderGroup: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 18, padding: 13 },
  sliderLabelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sliderLabel: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  sliderValue: { color: colors.cream, fontSize: 11, fontWeight: "900" },
  sliderTouchArea: { height: 35, justifyContent: "center", marginHorizontal: 11 },
  sliderTrack: { height: 5, borderRadius: 3, backgroundColor: colors.line, overflow: "hidden" },
  sliderFill: { height: 5, borderRadius: 3, backgroundColor: colors.terracotta },
  sliderThumb: { position: "absolute", top: 5, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.cream, borderWidth: 5, borderColor: colors.terracotta },
  sliderScale: { flexDirection: "row", justifyContent: "space-between", marginHorizontal: 10, marginTop: -1 },
  scaleText: { color: colors.subtle, fontSize: 8, fontWeight: "700" },
  secondSlider: { marginTop: 13 },
  options: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: { borderWidth: 1, borderColor: colors.line, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 10, backgroundColor: colors.surface },
  pillSelected: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  pillText: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  pillTextSelected: { color: colors.ink, fontWeight: "900" },
  locationCard: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 18 },
  locationIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.surfaceRaised, alignItems: "center", justifyContent: "center" },
  locationCopy: { flex: 1 },
  locationTitle: { color: colors.cream, fontSize: 11, fontWeight: "800" },
  locationBody: { color: colors.muted, fontSize: 9, lineHeight: 14, marginTop: 4 },
  locationButton: { backgroundColor: colors.lilac, borderRadius: 11, paddingHorizontal: 10, paddingVertical: 10 },
  locationButtonText: { color: colors.ink, fontSize: 8, fontWeight: "900", letterSpacing: 0.6 },
  helper: { color: colors.subtle, fontSize: 9, lineHeight: 14, marginTop: 8 },
  errorText: { color: colors.pass, fontSize: 10, lineHeight: 15, marginTop: 8 },
  footer: { flexDirection: "row", gap: 10, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 13, marginTop: 8 },
  resetButton: { minHeight: 49, minWidth: 95, alignItems: "center", justifyContent: "center", borderRadius: 15, backgroundColor: colors.surfaceRaised },
  resetText: { color: colors.muted, fontSize: 11, fontWeight: "800" },
  doneButton: { flex: 1, minHeight: 49, borderRadius: 15, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 9 },
  doneText: { color: colors.ink, fontSize: 12, fontWeight: "900" },
  disabled: { opacity: 0.55 },
});
