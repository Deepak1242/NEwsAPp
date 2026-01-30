import React, { useCallback, useState, useEffect } from "react";
import { FlatList, View, StyleSheet, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { SearchBar } from "@/components/SearchBar";
import { ArticleCard } from "@/components/ArticleCard";
import { EmptyState } from "@/components/EmptyState";
import { ArticleCardSkeleton } from "@/components/LoadingSkeleton";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getApiUrl } from "@/lib/query-client";
import {
  getBookmarks,
  addBookmark,
  removeBookmark,
} from "@/lib/storage";
import type { Article } from "@/types/news";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadBookmarks();
  }, []);

  const loadBookmarks = async () => {
    const bookmarks = await getBookmarks();
    setBookmarkedIds(new Set(bookmarks.map((b) => b.id)));
  };

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setIsLoading(true);
    setHasSearched(true);
    
    try {
      const baseUrl = getApiUrl();
      const response = await fetch(
        `${baseUrl}api/news/search?q=${encodeURIComponent(query.trim())}`,
      );
      
      if (!response.ok) {
        throw new Error("Search failed");
      }
      
      const data = await response.json();
      setResults(data.data || []);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  const handleArticlePress = useCallback((article: Article) => {
    navigation.navigate("ArticleDetail", { article });
  }, [navigation]);

  const handleBookmark = useCallback(async (article: Article) => {
    const isCurrentlyBookmarked = bookmarkedIds.has(article.id);
    
    if (isCurrentlyBookmarked) {
      await removeBookmark(article.id);
      setBookmarkedIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(article.id);
        return newSet;
      });
    } else {
      await addBookmark(article);
      setBookmarkedIds((prev) => new Set(prev).add(article.id));
    }
  }, [bookmarkedIds]);

  const handleClose = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleClear = useCallback(() => {
    setResults([]);
    setHasSearched(false);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Article }) => (
      <ArticleCard
        article={item}
        onPress={() => handleArticlePress(item)}
        onBookmark={() => handleBookmark(item)}
        isBookmarked={bookmarkedIds.has(item.id)}
      />
    ),
    [handleArticlePress, handleBookmark, bookmarkedIds],
  );

  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          {[1, 2, 3].map((i) => (
            <ArticleCardSkeleton key={i} />
          ))}
        </View>
      );
    }

    if (!hasSearched) {
      return (
        <EmptyState
          type="search"
          title="Search News"
          message="Enter keywords to find articles from around the world."
        />
      );
    }

    return (
      <EmptyState
        type="search"
        title="No Results"
        message={`No articles found for "${query}". Try different keywords.`}
      />
    );
  }, [isLoading, hasSearched, query]);

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + Spacing.md, backgroundColor: theme.backgroundRoot },
        ]}
      >
        <View style={styles.searchRow}>
          <View style={styles.searchBarContainer}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              onSubmit={handleSearch}
              onClear={handleClear}
              autoFocus
            />
          </View>
          <Pressable
            onPress={handleClose}
            style={styles.cancelButton}
            hitSlop={8}
            testID="close-search"
          >
            <ThemedText style={[styles.cancelText, { color: theme.primary }]}>
              Cancel
            </ThemedText>
          </Pressable>
        </View>
      </View>
      
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{
          paddingTop: Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          flexGrow: 1,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  searchBarContainer: {
    flex: 1,
  },
  cancelButton: {
    paddingVertical: Spacing.sm,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "500",
  },
  loadingContainer: {
    paddingTop: Spacing.lg,
  },
});
