import React from "react";
import {
  StyleSheet,
  View,
  Pressable,
  ImageBackground,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import {
  Spacing,
  BorderRadius,
  Shadows,
  CategoryColors,
} from "@/constants/theme";
import type { Article } from "@/types/news";

interface ArticleCardProps {
  article: Article;
  featured?: boolean;
  onPress: () => void;
  onBookmark?: () => void;
  isBookmarked?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) {
    return `${diffMins}m ago`;
  } else if (diffHours < 24) {
    return `${diffHours}h ago`;
  } else if (diffDays < 7) {
    return `${diffDays}d ago`;
  } else {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
}

function getCategoryColor(category: string): string {
  const normalizedCategory = category.toLowerCase() as keyof typeof CategoryColors;
  return CategoryColors[normalizedCategory] || CategoryColors.general;
}

export function ArticleCard({
  article,
  featured = false,
  onPress,
  onBookmark,
  isBookmarked = false,
}: ArticleCardProps) {
  const { theme, isDark } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const handleBookmark = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onBookmark?.();
  };

  const categoryColor = getCategoryColor(article.category);
  const timeAgo = formatTimeAgo(article.published_at);

  if (featured) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.featuredCard,
          { backgroundColor: theme.backgroundDefault },
          Shadows.featured,
          animatedStyle,
        ]}
        testID={`featured-article-${article.id}`}
      >
        <View style={styles.featuredImageContainer}>
          {article.image ? (
            <Image
              source={{ uri: article.image }}
              style={styles.featuredImage}
              contentFit="cover"
              transition={300}
            />
          ) : (
            <View
              style={[
                styles.featuredImage,
                styles.imagePlaceholder,
                { backgroundColor: theme.backgroundSecondary },
              ]}
            >
              <Feather name="image" size={48} color={theme.textSecondary} />
            </View>
          )}
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.7)"]}
            style={styles.imageGradient}
          />
          <View style={styles.featuredContent}>
            <View style={styles.categoryRow}>
              <View
                style={[styles.categoryBadge, { backgroundColor: categoryColor }]}
              >
                <ThemedText
                  style={[styles.categoryText, { color: "#FFFFFF" }]}
                >
                  {article.category.toUpperCase()}
                </ThemedText>
              </View>
            </View>
            <ThemedText
              style={[styles.featuredTitle, { color: "#FFFFFF" }]}
              numberOfLines={3}
            >
              {article.title}
            </ThemedText>
            <View style={styles.metaRow}>
              <ThemedText style={[styles.source, { color: "rgba(255,255,255,0.8)" }]}>
                {article.source}
              </ThemedText>
              <View style={styles.dot} />
              <ThemedText style={[styles.time, { color: "rgba(255,255,255,0.8)" }]}>
                {timeAgo}
              </ThemedText>
            </View>
          </View>
        </View>
        {onBookmark ? (
          <Pressable
            onPress={handleBookmark}
            style={styles.bookmarkButton}
            hitSlop={12}
            testID={`bookmark-button-${article.id}`}
          >
            <Feather
              name={isBookmarked ? "bookmark" : "bookmark"}
              size={20}
              color={isBookmarked ? theme.primary : "#FFFFFF"}
            />
          </Pressable>
        ) : null}
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.compactCard,
        { backgroundColor: theme.backgroundDefault },
        Shadows.card,
        animatedStyle,
      ]}
      testID={`article-${article.id}`}
    >
      <View style={styles.compactContent}>
        <View style={styles.compactTextContainer}>
          <View style={styles.categoryRow}>
            <View
              style={[
                styles.categoryDot,
                { backgroundColor: categoryColor },
              ]}
            />
            <ThemedText
              style={[styles.compactCategory, { color: categoryColor }]}
            >
              {article.category.toUpperCase()}
            </ThemedText>
          </View>
          <ThemedText
            style={[styles.compactTitle, { color: theme.text }]}
            numberOfLines={2}
          >
            {article.title}
          </ThemedText>
          <View style={styles.metaRow}>
            <ThemedText style={[styles.source, { color: theme.textSecondary }]}>
              {article.source}
            </ThemedText>
            <View style={[styles.dot, { backgroundColor: theme.textSecondary }]} />
            <ThemedText style={[styles.time, { color: theme.textSecondary }]}>
              {timeAgo}
            </ThemedText>
          </View>
        </View>
        {article.image ? (
          <Image
            source={{ uri: article.image }}
            style={styles.compactImage}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View
            style={[
              styles.compactImage,
              styles.imagePlaceholder,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather name="image" size={24} color={theme.textSecondary} />
          </View>
        )}
      </View>
      {onBookmark ? (
        <Pressable
          onPress={handleBookmark}
          style={styles.compactBookmarkButton}
          hitSlop={12}
          testID={`bookmark-button-${article.id}`}
        >
          <Feather
            name={isBookmarked ? "bookmark" : "bookmark"}
            size={18}
            color={isBookmarked ? theme.primary : theme.textSecondary}
          />
        </Pressable>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  featuredCard: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    marginBottom: Spacing.lg,
  },
  featuredImageContainer: {
    height: 240,
    position: "relative",
  },
  featuredImage: {
    width: "100%",
    height: "100%",
  },
  imageGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "70%",
  },
  featuredContent: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: Spacing.lg,
  },
  featuredTitle: {
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 26,
    marginBottom: Spacing.sm,
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: Spacing.xs,
  },
  compactCategory: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  source: {
    fontSize: 12,
    fontWeight: "500",
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: "rgba(255,255,255,0.6)",
    marginHorizontal: Spacing.sm,
  },
  time: {
    fontSize: 12,
  },
  bookmarkButton: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  compactCard: {
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  compactContent: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  compactTextContainer: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  compactImage: {
    width: 88,
    height: 88,
    borderRadius: BorderRadius.xs,
  },
  compactBookmarkButton: {
    position: "absolute",
    bottom: Spacing.md,
    right: Spacing.md,
    padding: Spacing.xs,
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
});
