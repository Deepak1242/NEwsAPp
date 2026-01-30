import React from "react";
import { StyleSheet, Pressable, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, CategoryColors } from "@/constants/theme";
import type { NewsCategory } from "@/types/news";

interface CategoryCardProps {
  category: NewsCategory;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const categoryIcons: Record<NewsCategory, keyof typeof Feather.glyphMap> = {
  general: "globe",
  business: "briefcase",
  technology: "cpu",
  sports: "activity",
  entertainment: "film",
  health: "heart",
  science: "zap",
};

const categoryLabels: Record<NewsCategory, string> = {
  general: "General",
  business: "Business",
  technology: "Technology",
  sports: "Sports",
  entertainment: "Entertainment",
  health: "Health",
  science: "Science",
};

export function CategoryCard({ category, onPress }: CategoryCardProps) {
  const { theme, isDark } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const categoryColor = CategoryColors[category];
  const icon = categoryIcons[category];
  const label = categoryLabels[category];

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault },
        Shadows.card,
        animatedStyle,
      ]}
      testID={`category-${category}`}
    >
      <View
        style={[styles.iconContainer, { backgroundColor: `${categoryColor}15` }]}
      >
        <Feather name={icon} size={28} color={categoryColor} />
      </View>
      <ThemedText style={[styles.label, { color: theme.text }]}>
        {label}
      </ThemedText>
      <View style={[styles.colorBar, { backgroundColor: categoryColor }]} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 120,
    position: "relative",
    overflow: "hidden",
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  colorBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
  },
});
