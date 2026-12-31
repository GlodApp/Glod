import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "../theme/tokens";

export function DiscoverScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.eyebrow}>MØT NOEN PÅ ORDENTLIG</Text>
      <Text style={styles.title}>Oppdag</Text>
      <Text style={styles.subtitle}>
        Ekte kjemi begynner med mer enn et bilde.
      </Text>

      <View style={styles.feature}>
        <View style={styles.featureTop}>
          <View style={styles.orbit}>
            <View style={styles.orbitInner} />
            <View style={styles.orbitDot} />
          </View>
          <Text style={styles.cardEyebrow}>EN LITEN TANKE</Text>
        </View>
        <Text style={styles.cardTitle}>Det handler om hvem du er.</Text>
        <Text style={styles.cardBody}>
          Vi tror de beste møtene starter med nysgjerrighet, personlighet og
          samtaler som betyr noe.
        </Text>
        <View style={styles.divider} />
        <Text style={styles.promptLabel}>ET SPØRSMÅL Å STARTE MED</Text>
        <Text style={styles.prompt}>
          Hva er en helt vanlig ting som alltid gjør dagen din litt bedre?
        </Text>
      </View>

      <View style={styles.note}>
        <Text style={styles.noteMark}>✦</Text>
        <Text style={styles.noteText}>
          Her skal du møte mennesker – ikke bare bla forbi dem.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: spacing.section },
  eyebrow: { color: colors.terracotta, fontSize: typography.micro, fontWeight: "700", letterSpacing: 2 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 46, fontWeight: "600", letterSpacing: -1.5, marginTop: spacing.md },
  subtitle: { color: colors.muted, fontSize: typography.body, lineHeight: 23, marginTop: spacing.sm },
  feature: {
    marginTop: spacing.xxl,
    padding: spacing.xl,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  featureTop: { minHeight: 92, justifyContent: "space-between", alignItems: "flex-start" },
  orbit: { width: 66, height: 66, borderRadius: 33, borderWidth: 1, borderColor: colors.terracotta, alignItems: "center", justifyContent: "center" },
  orbitInner: { width: 37, height: 37, borderRadius: 19, borderWidth: 1, borderColor: colors.terracotta, opacity: 0.7 },
  orbitDot: { position: "absolute", right: 5, top: 8, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.terracotta },
  cardEyebrow: { color: colors.terracotta, fontSize: typography.micro, fontWeight: "700", letterSpacing: 1.8 },
  cardTitle: { color: colors.cream, fontSize: typography.title, lineHeight: 32, fontWeight: "600", letterSpacing: -0.5, marginTop: spacing.md },
  cardBody: { color: colors.muted, fontSize: 14, lineHeight: 22, marginTop: spacing.sm },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginVertical: spacing.xl },
  promptLabel: { color: colors.terracotta, fontSize: typography.micro, fontWeight: "700", letterSpacing: 1.4 },
  prompt: { color: colors.cream, fontSize: 16, lineHeight: 24, marginTop: spacing.sm, fontWeight: "500" },
  note: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginTop: spacing.xl, paddingHorizontal: spacing.sm },
  noteMark: { color: colors.terracotta, fontSize: 19 },
  noteText: { flex: 1, color: colors.muted, fontSize: 12, lineHeight: 18 },
});
