import React, { useEffect, useState } from "react";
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
import { Ionicons } from "@react-native-vector-icons/ionicons";
import * as ImagePicker from "expo-image-picker";
import { colors, radius } from "../theme/tokens";
import type { Gender, LookingFor, UserProfile } from "../types";

type Props = {
  initialProfile?: UserProfile | null;
  mode: "create" | "edit";
  onSave: (profile: UserProfile) => void;
  onCancel?: () => void;
};

const genderOptions: { value: Gender; label: string }[] = [
  { value: "woman", label: "Kvinne" },
  { value: "man", label: "Mann" },
  { value: "nonBinary", label: "Ikke-binær" },
  { value: "preferNotToSay", label: "Vil ikke oppgi" },
];

const preferenceOptions: { value: LookingFor; label: string }[] = [
  { value: "women", label: "Kvinner" },
  { value: "men", label: "Menn" },
];

const profilePrompts = [
  "Hva er en helt vanlig ting som gjør dagen din litt bedre?",
  "Min perfekte fridag",
  "Jeg faller litt ekstra for",
  "En ting jeg gjerne vil oppleve",
  "Den beste måten å bli kjent med meg på",
];

function getBirthDateDigits(value: string): string {
  return Array.from(value)
    .filter((character) => character >= "0" && character <= "9")
    .join("")
    .slice(0, 8);
}

function formatBirthDateInput(value: string): string {
  const digits = getBirthDateDigits(value);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return digits.slice(0, 2) + "." + digits.slice(2);
  return digits.slice(0, 2) + "." + digits.slice(2, 4) + "." + digits.slice(4);
}

function getAgeFromBirthDate(value: string): number | null {
  const digits = getBirthDateDigits(value);
  if (digits.length !== 8) return null;

  const day = Number(digits.slice(0, 2));
  const month = Number(digits.slice(2, 4));
  const year = Number(digits.slice(4));
  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year) || year < 1900) {
    return null;
  }

  const birthDate = new Date(year, month - 1, day);
  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day
  ) return null;

  const today = new Date();
  if (birthDate > today) return null;

  let age = today.getFullYear() - year;
  const birthdayHasPassed =
    today.getMonth() > month - 1 ||
    (today.getMonth() === month - 1 && today.getDate() >= day);
  if (!birthdayHasPassed) age -= 1;
  return age;
}

export function ProfileFormScreen({ initialProfile, mode, onSave, onCancel }: Props) {
  const [name, setName] = useState(initialProfile?.name ?? "");
  const [birthDate, setBirthDate] = useState(getBirthDateDigits(initialProfile?.birthDate ?? ""));
  const [gender, setGender] = useState<Gender | null>(initialProfile?.gender ?? null);
  const [lookingFor, setLookingFor] = useState<LookingFor[]>(initialProfile?.lookingFor ?? []);
  const [city, setCity] = useState(initialProfile?.city ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [interests, setInterests] = useState(initialProfile?.interests.join(", ") ?? "");
  const [promptQuestion, setPromptQuestion] = useState(initialProfile?.promptQuestion ?? profilePrompts[0]);
  const [promptAnswer, setPromptAnswer] = useState(initialProfile?.promptAnswer ?? "");
  const [photoUri, setPhotoUri] = useState(initialProfile?.photoUri);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [relationshipIntent, setRelationshipIntent] = useState<UserProfile["relationshipIntent"]>(initialProfile?.relationshipIntent);
  const [smoking, setSmoking] = useState<NonNullable<UserProfile["lifestyle"]>["smoking"]>(initialProfile?.lifestyle?.smoking);
  const [drinking, setDrinking] = useState<NonNullable<UserProfile["lifestyle"]>["drinking"]>(initialProfile?.lifestyle?.drinking);
  const [exercise, setExercise] = useState<NonNullable<UserProfile["lifestyle"]>["exercise"]>(initialProfile?.lifestyle?.exercise);
  const [children, setChildren] = useState<NonNullable<UserProfile["lifestyle"]>["children"]>(initialProfile?.lifestyle?.children);
  const [isPicking, setIsPicking] = useState(false);
  const calculatedAgePreview = getAgeFromBirthDate(birthDate);

  useEffect(() => {
    setPhotoFailed(false);
  }, [photoUri]);

  const togglePreference = (value: LookingFor) => {
    setLookingFor((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  };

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
    const normalizedBirthDate = formatBirthDateInput(birthDate);
    const calculatedAge = getAgeFromBirthDate(normalizedBirthDate);

    if (!photoUri?.trim() || photoFailed) {
      Alert.alert("Profilbilde mangler", "Velg et profilbilde som kan vises før du oppretter eller lagrer profilen.");
      return;
    }
    if (cleanName.length < 2) {
      Alert.alert("Legg inn fornavnet ditt", "Navnet må inneholde minst to tegn.");
      return;
    }
    if (calculatedAge === null) {
      Alert.alert("Sjekk fødselsdatoen", "Skriv inn en gyldig dato i formatet DD.MM.ÅÅÅÅ.");
      return;
    }
    if (calculatedAge < 18) {
      Alert.alert("Aldersgrense", "Du må være minst 18 år for å bruke GLØD.");
      return;
    }
    if (!gender) {
      Alert.alert("Velg kjønn", "Velg det alternativet som beskriver deg best.");
      return;
    }
    if (lookingFor.length === 0) {
      Alert.alert("Hvem ser du etter?", "Velg menn, kvinner eller begge deler.");
      return;
    }
    if (cleanCity.length < 2) {
      Alert.alert("Hvor bor du?", "Skriv inn byen eller stedet du bor.");
      return;
    }
    if (cleanBio.length < 20) {
      Alert.alert("Fortell litt om deg selv", "Skriv minst 20 tegn, så profilen får litt personlighet.");
      return;
    }

    onSave({
      name: cleanName,
      birthDate: normalizedBirthDate,
      age: calculatedAge,
      gender,
      lookingFor,
      city: cleanCity,
      bio: cleanBio,
      interests: Array.from(new Map(interests.split(",").map((item) => item.trim()).filter(Boolean).map((item) => [item.toLocaleLowerCase("nb-NO"), item])).values()).slice(0, 8),
      promptQuestion,
      promptAnswer: promptAnswer.trim(),
      photoUri,
      relationshipIntent,
      lifestyle: { smoking, drinking, exercise, children },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" && mode === "edit" ? 62 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introBlock}>
          <Text style={styles.eyebrow}>{mode === "create" ? "VELKOMMEN TIL GLØD" : "DIN PROFIL"}</Text>
          <Text style={styles.title}>{mode === "create" ? "La oss bli litt kjent." : "Fortell litt mer om deg."}</Text>
          <Text style={styles.intro}>
            {mode === "create"
              ? "En god profil begynner med noen få ting om deg."
              : "Oppdater opplysningene dine. Du kan endre dem senere."}
          </Text>
        </View>

        <Pressable onPress={choosePhoto} disabled={isPicking} style={styles.photoPicker} accessibilityRole="button">
          {photoUri && !photoFailed ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.photo}
              onError={() => setPhotoFailed(true)}
              accessibilityLabel="Valgt profilbilde"
            />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera-outline" size={28} color={colors.terracotta} />
              <Text style={styles.photoText}>
                {photoFailed ? "Bildet kunne ikke lastes inn" : "Legg til et profilbilde"}
              </Text>
              <Text style={styles.photoHint}>
                {photoFailed ? "Trykk her for å velge et annet bilde" : "Minst ett bilde er påkrevd for profilen din."}
              </Text>
            </View>
          )}
          <View style={styles.photoBadge}>
            <Text style={styles.photoBadgeText}>{isPicking ? "ÅPNER…" : photoUri ? "ENDRE BILDE" : "PÅKREVD"}</Text>
          </View>
        </Pressable>
        {photoUri ? (
          <Pressable
            onPress={() => setPhotoUri(undefined)}
            style={styles.removePhotoButton}
            accessibilityRole="button"
            accessibilityLabel="Fjern profilbilde"
          >
            <Ionicons name="trash-outline" size={13} color={colors.pass} />
            <Text style={styles.removePhotoText}>Fjern profilbildet</Text>
          </Pressable>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>GRUNNLEGGENDE</Text>
          <View style={styles.field}>
            <Text style={styles.label}>FORNAVN</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Fornavn" placeholderTextColor={colors.subtle} style={styles.input} autoCapitalize="words" maxLength={40} returnKeyType="next" />
          </View>
          <View style={styles.row}>
            <View style={[styles.field, styles.birthDateField]}>
              <Text style={styles.label}>FØDSELSDATO</Text>
              <TextInput
                value={birthDate}
                onChangeText={(value) => setBirthDate(getBirthDateDigits(value))}
                onFocus={() => setBirthDate(getBirthDateDigits(birthDate))}
                onBlur={() => setBirthDate(formatBirthDateInput(birthDate))}
                placeholder="DDMMÅÅÅÅ"
                placeholderTextColor={colors.subtle}
                style={styles.input}
                keyboardType="number-pad"
                maxLength={10}
                returnKeyType="next"
              />
            </View>
            <View style={[styles.field, styles.cityField]}>
              <Text style={styles.label}>BOR I</Text>
              <TextInput value={city} onChangeText={setCity} placeholder="By eller sted" placeholderTextColor={colors.subtle} style={styles.input} autoCapitalize="words" maxLength={50} returnKeyType="next" />
            </View>
          </View>
          <Text style={styles.helper}>{calculatedAgePreview !== null ? `Beregnet alder: ${calculatedAgePreview} år` : getBirthDateDigits(birthDate).length === 8 ? "Kontroller fødselsdatoen." : "Skriv fødselsdatoen med åtte siffer. Den formateres automatisk."}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>OM DEG OG PREFERANSENE DINE</Text>
          <Text style={styles.label}>JEG IDENTIFISERER MEG SOM</Text>
          <View style={styles.optionsWrap}>
            {genderOptions.map((option) => {
              const selected = gender === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setGender(option.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[styles.option, selected && styles.optionSelected]}
                >
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, styles.preferenceLabel]}>JEG ØNSKER Å BLI KJENT MED</Text>
          <View style={styles.optionsWrap}>
            {preferenceOptions.map((option) => {
              const selected = lookingFor.includes(option.value);
              return (
                <Pressable
                  key={option.value}
                  onPress={() => togglePreference(option.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[styles.option, selected && styles.optionSelected]}
                >
                  <Ionicons
                    name={selected ? "checkmark-circle" : "ellipse-outline"}
                    size={16}
                    color={selected ? "#1A100D" : colors.muted}
                  />
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option.label}</Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setLookingFor((current) =>
                current.length === 2 ? [] : ["women", "men"],
              )}
              accessibilityRole="button"
              accessibilityState={{ selected: lookingFor.length === 2 }}
              style={[styles.option, lookingFor.length === 2 && styles.optionSelected]}
            >
              <Ionicons
                name={lookingFor.length === 2 ? "checkmark-circle" : "people-outline"}
                size={16}
                color={lookingFor.length === 2 ? "#1A100D" : colors.muted}
              />
              <Text style={[styles.optionText, lookingFor.length === 2 && styles.optionTextSelected]}>Begge deler</Text>
            </Pressable>
          </View>
          <Text style={styles.helper}>Velg én eller begge. GLØD viser bare profiler som passer med valget ditt.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>GI PROFILEN PERSONLIGHET</Text>
          <View style={styles.field}>
            <Text style={styles.label}>LITT OM DEG</Text>
            <TextInput value={bio} onChangeText={setBio} placeholder="Hva liker du, hva får deg til å le, og hva er du nysgjerrig på?" placeholderTextColor={colors.subtle} style={[styles.input, styles.multiline]} multiline textAlignVertical="top" maxLength={300} />
            <Text style={styles.counter}>{bio.length}/300</Text>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>INTERESSER</Text>
            <TextInput value={interests} onChangeText={setInterests} placeholder="Legg til interessene dine" placeholderTextColor={colors.subtle} style={styles.input} maxLength={120} />
            <Text style={styles.helper}>Skill interessene med komma.</Text>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>VELG ET SPØRSMÅL</Text>
            <View style={styles.promptOptions}>
              {profilePrompts.map((question) => {
                const selected = promptQuestion === question;
                return (
                  <Pressable
                    key={question}
                    onPress={() => setPromptQuestion(question)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={[styles.promptOption, selected && styles.promptOptionSelected]}
                  >
                    <Text style={[styles.promptOptionText, selected && styles.promptOptionTextSelected]}>{question}</Text>
                    {selected ? <Ionicons name="checkmark-circle" size={15} color={colors.ink} /> : null}
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.question}>{promptQuestion}</Text>
            <TextInput value={promptAnswer} onChangeText={setPromptAnswer} placeholder="Skriv svaret ditt…" placeholderTextColor={colors.subtle} style={[styles.input, styles.answer]} multiline maxLength={180} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>HVA DU SER ETTER</Text>
          <Text style={styles.helper}>Valgfritt – velg bare det som beskriver det du ønsker.</Text>
          <Text style={styles.label}>RELASJONSINTENSJON</Text>
          <View style={styles.optionsWrap}>
            {([
              ["longTerm", "Et seriøst forhold"],
              ["open", "Åpen for mulighetene"],
              ["friends", "Nye bekjentskaper"],
              ["unsure", "Usikker ennå"],
            ] as const).map(([value, label]) => (
              <Pressable key={value} onPress={() => setRelationshipIntent(value)} style={[styles.option, relationshipIntent === value && styles.optionSelected]} accessibilityRole="button" accessibilityState={{ selected: relationshipIntent === value }}>
                <Text style={[styles.optionText, relationshipIntent === value && styles.optionTextSelected]}>{label}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.helper}>Det gjør det enklere å finne mennesker som ønsker noe av det samme.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>LITT OM LIVSSTILEN DIN</Text>
          <Text style={styles.helper}>Alle feltene er valgfrie. Ubesvarte felt vises ikke som opplysninger på profilen.</Text>
          {([
            { title: "RØYKING", value: smoking, setter: setSmoking, options: [["no", "Nei"], ["sometimes", "Av og til"], ["yes", "Ja"]] },
            { title: "ALKOHOL", value: drinking, setter: setDrinking, options: [["no", "Drikker ikke"], ["sometimes", "Sosialt"], ["yes", "Ofte"]] },
            { title: "TRENING", value: exercise, setter: setExercise, options: [["often", "Ofte"], ["sometimes", "Av og til"], ["rarely", "Sjelden"]] },
            { title: "BARN", value: children, setter: setChildren, options: [["have", "Har barn"], ["want", "Ønsker barn"], ["dontWant", "Ønsker ikke"], ["unsure", "Usikker"]] },
          ] as const).map((item) => (
            <View style={styles.field} key={item.title}>
              <Text style={styles.label}>{item.title}</Text>
              <View style={styles.optionsWrap}>
                {item.options.map(([value, label]) => (
                  <Pressable key={value} onPress={() => item.setter(value as never)} style={[styles.option, item.value === value && styles.optionSelected]} accessibilityRole="button" accessibilityState={{ selected: item.value === value }}>
                    <Text style={[styles.optionText, item.value === value && styles.optionTextSelected]}>{label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </View>

        <Pressable onPress={submit} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.primaryButtonText}>{mode === "create" ? "Opprett testprofil" : "Lagre endringer"}</Text>
          <Ionicons name="arrow-forward" size={18} color="#1A100D" />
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
  content: { paddingHorizontal: 22, paddingTop: 28, paddingBottom: 44 },
  introBlock: { marginBottom: 22 },
  eyebrow: { color: colors.terracotta, fontSize: 10, fontWeight: "800", letterSpacing: 2 },
  title: { color: colors.cream, fontSize: 32, lineHeight: 39, letterSpacing: -1.2, fontWeight: "700", marginTop: 12 },
  intro: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 9 },
  photoPicker: { height: 170, borderRadius: radius.card, overflow: "hidden", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, marginBottom: 26 },
  photo: { width: "100%", height: "100%" },
  photoPlaceholder: { flex: 1, alignItems: "center", justifyContent: "center", gap: 7 },
  photoText: { color: colors.cream, fontSize: 13, fontWeight: "600" },
  photoHint: { color: colors.subtle, fontSize: 10 },
  photoBadge: { position: "absolute", right: 11, bottom: 11, backgroundColor: "#100E12EE", paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20 },
  photoBadgeText: { color: colors.cream, fontSize: 8, fontWeight: "800", letterSpacing: 1.1 },
  removePhotoButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, alignSelf: "center", paddingHorizontal: 12, paddingVertical: 9, marginTop: -17, marginBottom: 17 },
  removePhotoText: { color: colors.pass, fontSize: 10, fontWeight: "700" },
  section: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 19, marginBottom: 22 },
  sectionTitle: { color: colors.terracotta, fontSize: 9, fontWeight: "800", letterSpacing: 1.6, marginBottom: 17 },
  field: { marginBottom: 17 },
  row: { flexDirection: "row", gap: 12 },
  birthDateField: { flex: 1.1 },
  cityField: { flex: 1 },
  label: { color: colors.muted, fontSize: 9, fontWeight: "800", letterSpacing: 1.25, marginBottom: 8 },
  input: { minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceRaised, color: colors.cream, paddingHorizontal: 15, paddingVertical: 13, fontSize: 14 },
  helper: { color: colors.subtle, fontSize: 10, lineHeight: 15, marginTop: -7, marginBottom: 7 },
  optionsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 },
  option: { minHeight: 39, borderRadius: 22, paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: 6 },
  optionSelected: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  optionText: { color: colors.muted, fontSize: 11, fontWeight: "600" },
  optionTextSelected: { color: colors.ink, fontWeight: "800" },
  preferenceLabel: { marginTop: 5 },
  multiline: { minHeight: 112, paddingTop: 14, lineHeight: 21 },
  counter: { color: colors.subtle, fontSize: 10, textAlign: "right", marginTop: 5 },
  promptOptions: { gap: 7, marginBottom: 13 },
  promptOption: { minHeight: 42, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: 11, paddingVertical: 9 },
  promptOptionSelected: { borderColor: colors.terracotta, backgroundColor: colors.terracottaSoft },
  promptOptionText: { flex: 1, color: colors.muted, fontSize: 10, lineHeight: 15, fontWeight: "600" },
  promptOptionTextSelected: { color: colors.cream, fontWeight: "800" },
  question: { color: colors.cream, fontSize: 13, lineHeight: 19, marginBottom: 9 },
  answer: { minHeight: 76, textAlignVertical: "top", lineHeight: 20 },
  primaryButton: { minHeight: 56, borderRadius: radius.control, backgroundColor: colors.terracotta, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 2 },
  pressed: { opacity: 0.82 },
  primaryButtonText: { color: "#1A100D", fontWeight: "800", fontSize: 14 },
  cancelButton: { alignItems: "center", paddingVertical: 16 },
  cancelText: { color: colors.muted, fontSize: 13 },
  privacyNote: { color: colors.subtle, fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 16, letterSpacing: 0.3 },
});
