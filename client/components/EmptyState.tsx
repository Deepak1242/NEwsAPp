import React from "react";
import { StyleSheet, View, Image } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

type EmptyStateType = "news" | "bookmarks" | "search";

interface EmptyStateProps {
  type: EmptyStateType;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const images: Record<EmptyStateType, any> = {
  news: require("../../assets/images/empty-news.png"),
  bookmarks: require("../../assets/images/empty-bookmarks.png"),
  search: require("../../assets/images/empty-search.png"),
};

export function EmptyState({
  type,
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Image source={images[type]} style={styles.image} resizeMode="contain" />
      <ThemedText style={[styles.title, { color: theme.text }]}>{title}</ThemedText>
      <ThemedText style={[styles.message, { color: theme.textSecondary }]}>
        {message}
      </ThemedText>
      {actionLabel && onAction ? (
        <Button onPress={onAction} style={styles.button}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["3xl"],
  },
  image: {
    width: 180,
    height: 180,
    marginBottom: Spacing["2xl"],
    opacity: 0.9,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  message: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 280,
  },
  button: {
    marginTop: Spacing["2xl"],
    paddingHorizontal: Spacing["3xl"],
  },
});
