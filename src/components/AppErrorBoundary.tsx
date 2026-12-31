import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, radius } from "../theme/tokens";

type Props = React.PropsWithChildren;

type State = {
  hasError: boolean;
  resetKey: number;
};

export class AppErrorBoundary extends React.Component<Props, State> {
  state: State = {
    hasError: false,
    resetKey: 0,
  };

  static getDerivedStateFromError(): Partial<State> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("GLØD encountered a rendering error", error, info.componentStack);
  }

  private retry = () => {
    this.setState((current) => ({
      hasError: false,
      resetKey: current.resetKey + 1,
    }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.root}>
          <View style={styles.icon}>
            <Text style={styles.iconText}>glød</Text>
          </View>
          <Text style={styles.title}>Noe gikk galt</Text>
          <Text style={styles.body}>
            GLØD støtte på en uventet feil. Prøv å åpne visningen på nytt.
            De lokalt lagrede profilopplysningene dine blir ikke slettet.
          </Text>
          <Pressable
            onPress={this.retry}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Prøv igjen</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <React.Fragment key={this.state.resetKey}>
        {this.props.children}
      </React.Fragment>
    );
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 34,
  },
  icon: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.card,
    paddingHorizontal: 22,
    paddingVertical: 14,
    marginBottom: 22,
  },
  iconText: {
    color: colors.cream,
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1.5,
  },
  title: {
    color: colors.cream,
    fontSize: 23,
    fontWeight: "800",
    textAlign: "center",
  },
  body: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 10,
    maxWidth: 300,
  },
  button: {
    marginTop: 24,
    minHeight: 50,
    minWidth: 150,
    borderRadius: radius.control,
    backgroundColor: colors.terracotta,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  buttonText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.82,
  },
});
