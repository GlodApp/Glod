import React, { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { colors, radius } from "../theme/tokens";
import type { UserProfile } from "../types";

type Props = {
  initialProfile?: UserProfile | null;
  mode: "create" | "edit";
  onSave: (profile: UserProfile) => void;
  onCancel?: () => void;
};

function formatBirthDateInput(value: string) {
  const digits = value.replace(/\\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`;
}

function getAgeFromBirthDate(value: string): number | null {
  const match = /^(\\d{2})\\.(\\d{2})\\.(\\d{4})$/.exec(value);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const birthDate = new Date(year, month - 1, day);
  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day
  ) return null;

  const today = new Date();
  if (birthDate > today) return null;
  let age = today.getFullYear() - year;
  const hasHadBirthdayThisYear =
    today.getMonth() > month - 1 ||
    (today.getMonth() === month - 1 && today.getDate() >= day);
  if (!hasHadBirthdayThisYear) age -= 1;
  return age;
}

export function ProfileFormScreen({ initialProfile, mode, onSave, onCancel }: Props) {
  const [name, setName] = useState(initialProfile?.name ?? "");
  const [birthDate, setBirthDate] = useState(initialProfile?.birthDate ?? "");
  const [city, setCity] = useState(initialProfile?.city ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [interests, setInterests] = useState(initialProfile?.interests.join(", ") ?? "");
  const [promptAnswer, setPromptAnswer] = useState(initialProfile?.promptAnswer ?? "");
  const [photoUri, setPhotoUri] = useState(initialProfile?.photoUri);
  const [isPicking, setIsPicking] = useState(false);

  const choosePhoto = async () => {
    try {
      setIsPicking(true);
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Tilgang til bilder",
          "GLØD trenger tilgang til bildebiblioteket for å bruke et bilde du selv velger.",
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 5],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Kunne ikke åpne bilder", "Prøv igjen, eller velg et bilde senere.");
    } finally {
      setIsPicking(false);
    }
  };

  const submit = () => {
    const cleanName = name.trim();
    const cleanCity = city.trim();
    const cleanBio = bio.trim();
    const calculatedAge = getAgeFromBirthDate(birthDate);

    if (cleanName.length < 2) {
      Alert.alert("Legg inn navnet ditt", "Navnet må inneholde minst to tegn.");
      return;
    }
    if (calculatedAge === null) {
      Alert.alert("Sjekk fødselsdatoen", "Skriv inn en gyldig dato i formatet DD.MM.ÅÅÅÅ.");
      return;
    }
    if (calculatedAge < 20 || calculatedAge > 45) {
      Alert.alert("Aldersgrense", "GLØD-testen er satt opp for aldersgruppen 20–45 år.");
      return;
    }
    if (cleanCity.length < 2) {
      Alert.alert("Hvor holder du til?", "Skriv inn et sted eller en by.");
      return;
    }
    if (cleanBio.length < 20) {
      Alert.alert("Fortell litt om deg selv", "Skriv minst 20 tegn, så profilen får litt personlighet.");
      return;
    }

    onSave({
      name: cleanName,
      birthDate,
      age: calculatedAge,
      city: cleanCity,
      bio: cleanBio,
      interests: interests.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 8),
      promptAnswer: promptAnswer.trim(),
      photoUri,
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>{mode === "create" ? "VELKOMMEN TIL GLØD" : "DIN PROFIL"}</Text>
        <Text style={styles.title}>{mode === "create" ? "La oss bli litt kjent." : "Fortell litt mer om deg."}</Text>
        <Text style={styles.intro}>
          {mode === "create"
            ? "Start med det viktigste. Du kan endre alt senere."
            : "Dette lagres bare lokalt på denne testtelefonen."}
        </Text>

        <Pressable onPress={choosePhoto} disabled={isPicking} style={styles.photoPicker} accessibilityRole="button">
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoPlus}>＋</Text>
              <Text style={styles.photoText}>Legg til et profilbilde</Text>
            </View>
          )}
          <View style={styles.photoBadge}>
            <Text style={styles.photoBadgeText}>{isPicking ? "ÅPNER…" : photoUri ? "ENDRE BILDE" : "VALGFRITT"}</Text>
          </View>
        </Pressable>

        <View style={styles.field}>
          <Text style={styles.label}>FORNAVN</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Skriv fornavnet ditt" placeholderTextColor={colors.subtle} style={styles.input} autoCapitalize="words" maxLength={40} returnKeyType="next" />
        </View>
        <View style={styles.row}>
          <View style={[styles.field, styles.birthDateField]}>
            <Text style={styles.label}>FØDSELSDATO</Text>
            <TextInput
              value={birthDate}
              onChangeText={(value) => setBirthDate(formatBirthDateInput(value))}
              placeholder="DD.MM.ÅÅÅÅ"
              placeholderTextColor={colors.subtle}
              style={styles.input}
              keyboardType="number-pad"
              maxLength={10}
              returnKeyType="next"
            />
          </View>
          <View style={[styles.field, styles.cityField]}>
            <Text style={styles.label}>STED</Text>
            <TextInput value={city} onChangeText={setCity} placeholder="Skriv inn bosted" placeholderTextColor={colors.subtle} style={styles.input} autoCapitalize="words" maxLength={50} returnKeyType="next" />
          </View>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>LITT OM DEG</Text>
          <TextInput value={bio} onChangeText={setBio} placeholder="Hva liker du, hva får deg til å le, og hva er du nysgjerrig på?" placeholderTextColor={colors.subtle} style={[styles.input, styles.multiline]} multiline textAlignVertical="top" maxLength={300} />
          <Text style={styles.counter}>{bio.length}/300</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>INTERESSER</Text>
          <TextInput value={interests} onChangeText={setInterests} placeholder="Legg til interessene dine" placeholderTextColor={colors.subtle} style={styles.input} maxLength={120} />
          <Text style={styles.hint}>Skill interessene med komma.</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>ET SPØRSMÅL Å SVARE PÅ</Text>
          <Text style={styles.question}>Hva er en helt vanlig ting som gjør dagen din litt bedre?</Text>
          <TextInput value={promptAnswer} onChangeText={setPromptAnswer} placeholder="Skriv svaret ditt…" placeholderTextColor={colors.subtle} style={[styles.input, styles.answer]} multiline maxLength={180} />
        </View>

        <Pressable onPress={submit} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.primaryButtonText}>{mode === "create" ? "Opprett testprofil" : "Lagre endringer"}</Text>
          <Text style={styles.buttonArrow}>→</Text>
        </Pressable>
        {onCancel ? (
          <Pressable onPress={onCancel} style={styles.cancelButton} accessibilityRole="button">
            <Text style={styles.cancelText}>Avbryt</Text>
          </Pressable>
        ) : null}
        <Text style={styles.privacyNote}>TESTVERSJON · Profilen lagres kun lokalt på enheten. Den blir ikke publisert.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 24, paddingTop: 34, paddingBottom: 42 },
  eyebrow: { color: colors.terracotta, fontSize: 10, fontWeight: "700", letterSpacing: 2 },
  title: { color: colors.cream, fontSize: 31, lineHeight: 38, letterSpacing: -1, fontWeight: "600", marginTop: 12 },
  intro: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 9, marginBottom: 24 },
  photoPicker: { height: 154, borderRadius: radius.card, overflow: "hidden", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, marginBottom: 24 },
  photo: { width: "100%", height: "100%" },
  photoPlaceholder: { flex: 1, alignItems: "center", justifyContent: "center" },
  photoPlus: { color: colors.terracotta, fontSize: 30, lineHeight: 36 },
  photoText: { color: colors.muted, fontSize: 12, marginTop: 4 },
  photoBadge: { position: "absolute", right: 10, bottom: 10, backgroundColor: "#11100FDD", paddingHorizontal: 9, paddingVertical: 6, borderRadius: 20 },
  photoBadgeText: { color: colors.cream, fontSize: 8, fontWeight: "700", letterSpacing: 1 },
  field: { marginBottom: 17 },
  row: { flexDirection: "row", gap: 12 },
  birthDateField: { flex: 1.1 },
  cityField: { flex: 1 },
  label: { color: colors.terracotta, fontSize: 9, fontWeight: "700", letterSpacing: 1.5, marginBottom: 8 },
  input: { minHeight: 50, borderRadius: radius.control, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, color: colors.cream, paddingHorizontal: 15, paddingVertical: 12, fontSize: 14 },
  multiline: { minHeight: 112, paddingTop: 14, lineHeight: 21 },
  counter: { color: colors.subtle, fontSize: 10, textAlign: "right", marginTop: 5 },
  hint: { color: colors.subtle, fontSize: 10, marginTop: 6 },
  question: { color: colors.muted, fontSize: 13, lineHeight: 19, marginBottom: 9 },
  answer: { minHeight: 72, textAlignVertical: "top", lineHeight: 20 },
  primaryButton: { minHeight: 56, borderRadius: radius.control, backgroundColor: colors.terracotta, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 4 },
  pressed: { opacity: 0.82 },
  primaryButtonText: { color: "#1A100D", fontWeight: "800", fontSize: 14 },
  buttonArrow: { color: "#1A100D", fontSize: 18, fontWeight: "700" },
  cancelButton: { alignItems: "center", paddingVertical: 16 },
  cancelText: { color: colors.muted, fontSize: 13 },
  privacyNote: { color: colors.subtle, fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 16, letterSpacing: 0.3 },
});
