import React, { useCallback, useState, useEffect } from "react";
import {
  ScrollView,
  View,
  StyleSheet,
  Pressable,
  Share,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, CategoryColors } from "@/constants/theme";
import { addBookmark, removeBookmark, isBookmarked } from "@/lib/storage";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type ArticleDetailRouteProp = RouteProp<RootStackParamList, "ArticleDetail">;

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getCategoryColor(category: string): string {
  const normalizedCategory = category.toLowerCase() as keyof typeof CategoryColors;
  return CategoryColors[normalizedCategory] || CategoryColors.general;
}

export default function ArticleDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation();
  const route = useRoute<ArticleDetailRouteProp>();
  
  const { article } = route.params;
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    checkBookmarkStatus();
  }, []);

  const checkBookmarkStatus = async () => {
    const status = await isBookmarked(article.id);
    setBookmarked(status);
  };

  const handleBookmark = useCallback(async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    if (bookmarked) {
      await removeBookmark(article.id);
      setBookmarked(false);
    } else {
      await addBookmark(article);
      setBookmarked(true);
    }
  }, [bookmarked, article]);

  const handleShare = useCallback(async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    try {
      await Share.share({
        title: article.title,
        message: `${article.title}\n\n${article.url}`,
        url: article.url,
      });
    } catch (error) {
      console.error("Share error:", error);
    }
  }, [article]);

  const handleReadMore = useCallback(async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    try {
      await WebBrowser.openBrowserAsync(article.url, {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
      });
    } catch (error) {
      console.error("Browser error:", error);
    }
  }, [article.url]);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: article.source,
      headerRight: () => (
        <View style={styles.headerButtons}>
          <Pressable
            onPress={handleShare}
            style={styles.headerButton}
            hitSlop={8}
            testID="share-button"
          >
            <Feather name="share" size={20} color={theme.text} />
          </Pressable>
          <Pressable
            onPress={handleBookmark}
            style={styles.headerButton}
            hitSlop={8}
            testID="bookmark-detail-button"
          >
            <Feather
              name={bookmarked ? "bookmark" : "bookmark"}
              size={20}
              color={bookmarked ? theme.primary : theme.text}
            />
          </Pressable>
        </View>
      ),
    });
  }, [navigation, handleShare, handleBookmark, bookmarked, theme, article.source]);

  const categoryColor = getCategoryColor(article.category);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: insets.bottom + Spacing["3xl"],
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      {article.image ? (
        <Image
          source={{ uri: article.image }}
          style={styles.heroImage}
          contentFit="cover"
          transition={300}
        />
      ) : (
        <View
          style={[styles.heroImage, styles.imagePlaceholder, { backgroundColor: theme.backgroundSecondary }]}
        >
          <Feather name="image" size={64} color={theme.textSecondary} />
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.metaRow}>
          <View
            style={[styles.categoryBadge, { backgroundColor: categoryColor }]}
          >
            <ThemedText style={[styles.categoryText, { color: "#FFFFFF" }]}>
              {article.category.toUpperCase()}
            </ThemedText>
          </View>
        </View>

        <ThemedText style={[styles.title, { color: theme.text }]}>
          {article.title}
        </ThemedText>

        <View style={styles.sourceRow}>
          <View style={[styles.sourceBadge, { backgroundColor: theme.backgroundSecondary }]}>
            <Feather name="globe" size={12} color={theme.textSecondary} />
            <ThemedText style={[styles.sourceText, { color: theme.textSecondary }]}>
              {article.source}
            </ThemedText>
          </View>
          <ThemedText style={[styles.dateText, { color: theme.textSecondary }]}>
            {formatDate(article.published_at)}
          </ThemedText>
        </View>

        {article.author ? (
          <View style={styles.authorRow}>
            <Feather name="user" size={14} color={theme.textSecondary} />
            <ThemedText style={[styles.authorText, { color: theme.textSecondary }]}>
              By {article.author}
            </ThemedText>
          </View>
        ) : null}

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        {article.description ? (
          <ThemedText style={[styles.description, { color: theme.text }]}>
            {article.description}
          </ThemedText>
        ) : (
          <ThemedText style={[styles.noDescription, { color: theme.textSecondary }]}>
            No preview available. Tap below to read the full article.
          </ThemedText>
        )}

        <Button onPress={handleReadMore} style={styles.readMoreButton}>
          Read Full Article
        </Button>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={handleShare}
            style={[styles.actionButton, { backgroundColor: theme.backgroundSecondary }]}
            testID="share-action-button"
          >
            <Feather name="share-2" size={18} color={theme.text} />
            <ThemedText style={[styles.actionButtonText, { color: theme.text }]}>
              Share
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={handleBookmark}
            style={[
              styles.actionButton,
              {
                backgroundColor: bookmarked
                  ? `${theme.primary}15`
                  : theme.backgroundSecondary,
              },
            ]}
            testID="save-action-button"
          >
            <Feather
              name={bookmarked ? "bookmark" : "bookmark"}
              size={18}
              color={bookmarked ? theme.primary : theme.text}
            />
            <ThemedText
              style={[
                styles.actionButtonText,
                { color: bookmarked ? theme.primary : theme.text },
              ]}
            >
              {bookmarked ? "Saved" : "Save"}
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroImage: {
    width: "100%",
    height: 240,
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: Spacing.lg,
  },
  metaRow: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    lineHeight: 34,
    marginBottom: Spacing.lg,
  },
  sourceRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  sourceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: "500",
  },
  dateText: {
    fontSize: 13,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  authorText: {
    fontSize: 14,
    fontStyle: "italic",
  },
  divider: {
    height: 1,
    marginVertical: Spacing.lg,
  },
  description: {
    fontSize: 17,
    lineHeight: 28,
    marginBottom: Spacing["2xl"],
  },
  noDescription: {
    fontSize: 15,
    fontStyle: "italic",
    textAlign: "center",
    marginBottom: Spacing["2xl"],
  },
  readMoreButton: {
    marginBottom: Spacing["2xl"],
  },
  actionsRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  headerButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  headerButton: {
    padding: Spacing.xs,
  },
});
