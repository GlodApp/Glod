import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { Tab } from "../components/TabBar";
import { colors, spacing, typography } from "../theme/tokens";

type Props = { tab: Exclude<Tab, "Oppdag"> };

const copy: Record<Props["tab"], { eyebrow: string; title: string; body: string; symbol: string }> = {
  Matcher: {
    eyebrow: "KJEMI TAR TID",
    title: "Matchene dine",
    body: "Når du og noen andre viser interesse for hverandre, finner dere matchen her.",
    symbol: "♡",
  },
  Chat: {
    eyebrow: "GODE SAMTALER STARTER HER",
    title: "Meldingene dine",
    body: "Når du får en match og starter en samtale, samler vi den her.",
    symbol: "○",
  },
  Profil: {
    eyebrow: "DETTE ER DEG",
    title: "Profilen din",
    body: "Her skal du kunne fortelle mer om hvem du er – med egne ord, bilder og små detaljer.",
    symbol: "◌",
  },
};

export function EmptyStateScreen({ tab }: Props) {
  const content = copy[tab];
  return (
    <View style={styles.screen}>
      <Text style={styles.eyebrow}>{content.eyebrow}</Text>
      <Text style={styles.title}>{content.title}</Text>
      <View style={styles.symbolWrap}>
        <Text style={styles.symbol}>{content.symbol}</Text>
      </View>
      <Text style={styles.body}>{content.body}</Text>
      <Text style={styles.footnote}>GLØD · Ekte kjemi. Ekte mennesker.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: spacing.section },
  eyebrow: { color: colors.terracotta, fontSize: typography.micro, fontWeight: "700", letterSpacing: 1.8 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 46, fontWeight: "600", letterSpacing: -1.5, marginTop: spacing.md },
  symbolWrap: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center", marginTop: 54, alignSelf: "center" },
  symbol: { color: colors.terracotta, fontSize: 39 },
  body: { color: colors.muted, fontSize: typography.body, lineHeight: 24, textAlign: "center", marginTop: spacing.xl, paddingHorizontal: spacing.md },
  footnote: { color: colors.subtle, fontSize: 10, letterSpacing: 1, textAlign: "center", marginTop: "auto", paddingBottom: spacing.xl },
});
