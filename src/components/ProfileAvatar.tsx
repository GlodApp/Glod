import React, { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/tokens";

type Props = {
  uri?: string | null;
  name: string;
  size?: number;
};

export function ProfileAvatar({ uri, name, size = 56 }: Props) {
  const [failed, setFailed] = useState(!uri);

  useEffect(() => {
    setFailed(!uri);
  }, [uri]);

  const dimensions = {
    width: size,
    height: size,
    borderRadius: Math.round(size * 0.3),
  };

  if (!uri || failed) {
    return (
      <View style={[styles.fallback, dimensions]}>
        <Text style={[styles.initial, { fontSize: size * 0.4 }]}>
          {name.trim().slice(0, 1).toUpperCase() || "?"}
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[styles.photo, dimensions]}
      resizeMode="cover"
      onError={() => setFailed(true)}
      accessibilityLabel={`Profilbilde av ${name}`}
    />
  );
}

const styles = StyleSheet.create({
  photo: { backgroundColor: colors.surfaceRaised },
  fallback: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: { color: colors.terracotta, fontWeight: "700" },
});
