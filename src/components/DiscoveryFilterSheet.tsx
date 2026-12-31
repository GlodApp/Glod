import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors, radius } from "../theme/tokens";

export type DiscoveryAgeBand =
  | "all"
  | "20-25"
  | "25-30"
  | "30-35"
  | "35-40"
  | "40-45";

export type DiscoveryFilters = {
  ageBand: DiscoveryAgeBand;
  maxDistanceKm: number | null;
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

const ageOptions: { value: DiscoveryAgeBand; label: string }[] = [
  { value: "all", label: "Alle 20–45" },
  { value: "20-25", label: "20–25" },
  { value: "25-30", label: "25–30" },
  { value: "30-35", label: "30–35" },
  { value: "35-40", label: "35–40" },
  { value: "40-45", label: "40–45" },
];

const distanceOptions: { value: number | null; label: string }[] = [
  { value: 10, label: "10 km" },
  { value: 25, label: "25 km" },
  { value: 50, label: "50 km" },
  { value: 100, label: "100 km" },
  { value: 250, label: "250 km" },
  { value: null, label: "Ubegrenset" },
];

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

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.sectionTitle}>ALDER</Text>
            <View style={styles.options}>
              {ageOptions.map((option) => {
                const selected = filters.ageBand === option.value;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => onChange({ ...filters, ageBand: option.value })}
                    style={[styles.pill, selected && styles.pillSelected]}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{option.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>AVSTAND</Text>
              <Text style={styles.sectionMeta}>{hasLocation ? "POSISJON AKTIV" : "VALGFRITT"}</Text>
            </View>
            {hasLocation ? (
              <View style={styles.options}>
                {distanceOptions.map((option) => {
                  const selected = filters.maxDistanceKm === option.value;
                  return (
                    <Pressable
                      key={option.label}
                      onPress={() => onChange({ ...filters, maxDistanceKm: option.value })}
                      style={[styles.pill, selected && styles.pillSelected]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{option.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View style={styles.locationCard}>
                <View style={styles.locationIcon}>
                  <Ionicons name="navigate" size={19} color={colors.lilac} />
                </View>
                <View style={styles.locationCopy}>
                  <Text style={styles.locationTitle}>Se hvem som er i nærheten</Text>
                  <Text style={styles.locationBody}>
                    Posisjonen brukes bare mens du bruker appen, og lagres ikke i profilen din.
                  </Text>
                </View>
                <Pressable
                  onPress={onEnableLocation}
                  disabled={isLocationLoading}
                  style={({ pressed }) => [styles.locationButton, pressed && styles.pressed, isLocationLoading && styles.disabled]}
                  accessibilityRole="button"
                >
                  <Text style={styles.locationButtonText}>{isLocationLoading ? "HENTER…" : "AKTIVER"}</Text>
                </Pressable>
              </View>
            )}
            {locationError ? <Text style={styles.errorText}>{locationError}</Text> : null}
            {hasLocation ? (
              <Text style={styles.helper}>
                Avstanden er omtrentlig. Testprofilene er plassert ved bysentrum, ikke på en faktisk adresse.
              </Text>
            ) : null}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>FELLES INTERESSER</Text>
              <Text style={styles.sectionMeta}>{filters.interests.length ? filters.interests.length + " VALGT" : "VALGFRITT"}</Text>
            </View>
            <View style={styles.options}>
              {interests.map((interest) => {
                const selected = filters.interests.includes(interest);
                return (
                  <Pressable
                    key={interest}
                    onPress={() => toggleInterest(interest)}
                    style={[styles.pill, selected && styles.pillSelected]}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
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
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 23, marginBottom: 10 },
  sectionTitle: { color: colors.cream, fontSize: 9, fontWeight: "900", letterSpacing: 1.25, marginBottom: 10 },
  sectionMeta: { color: colors.subtle, fontSize: 7, fontWeight: "900", letterSpacing: 1 },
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
  helper: { color: colors.subtle, fontSize: 9, lineHeight: 14, marginTop: 9 },
  errorText: { color: colors.pass, fontSize: 10, lineHeight: 15, marginTop: 8 },
  footer: { flexDirection: "row", gap: 10, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 13, marginTop: 8 },
  resetButton: { minHeight: 49, minWidth: 95, alignItems: "center", justifyContent: "center", borderRadius: 15, backgroundColor: colors.surfaceRaised },
  resetText: { color: colors.muted, fontSize: 11, fontWeight: "800" },
  doneButton: { flex: 1, minHeight: 49, borderRadius: 15, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 9 },
  doneText: { color: colors.ink, fontSize: 12, fontWeight: "900" },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.55 },
});
