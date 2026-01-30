import React, { useCallback, useState, useEffect } from "react";
import { FlatList, RefreshControl, View, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { ArticleCard } from "@/components/ArticleCard";
import { EmptyState } from "@/components/EmptyState";
import { NewsListSkeleton } from "@/components/LoadingSkeleton";
import { FAB } from "@/components/FAB";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import { getApiUrl } from "@/lib/query-client";
import {
  getBookmarks,
  addBookmark,
  removeBookmark,
  getCachedNews,
  setCachedNews,
} from "@/lib/storage";
import type { Article } from "@/types/news";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

async function fetchNews(): Promise<Article[]> {
  const cached = await getCachedNews();
  
  try {
    const baseUrl = getApiUrl();
    const response = await fetch(`${baseUrl}api/news`);
    
    if (!response.ok) {
      if (cached) return cached;
      throw new Error("Failed to fetch news");
    }
    
    const data = await response.json();
    await setCachedNews(data.data || []);
    return data.data || [];
  } catch (error) {
    if (cached) return cached;
    throw error;
  }
}

export default function HeadlinesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const queryClient = useQueryClient();
  
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  const { data: articles, isLoading, error, refetch, isRefetching } = useQuery<Article[]>({
    queryKey: ["/api/news"],
    queryFn: fetchNews,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    loadBookmarks();
  }, []);

  const loadBookmarks = async () => {
    const bookmarks = await getBookmarks();
    setBookmarkedIds(new Set(bookmarks.map((b) => b.id)));
  };

  const handleRefresh = useCallback(async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await refetch();
    await loadBookmarks();
  }, [refetch]);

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
    
    queryClient.invalidateQueries({ queryKey: ["/bookmarks"] });
  }, [bookmarkedIds, queryClient]);

  const handleSearchPress = useCallback(() => {
    navigation.navigate("Search");
  }, [navigation]);

  const renderItem = useCallback(
    ({ item, index }: { item: Article; index: number }) => (
      <ArticleCard
        article={item}
        featured={index === 0}
        onPress={() => handleArticlePress(item)}
        onBookmark={() => handleBookmark(item)}
        isBookmarked={bookmarkedIds.has(item.id)}
      />
    ),
    [handleArticlePress, handleBookmark, bookmarkedIds],
  );

  const renderEmpty = useCallback(() => {
    if (isLoading) return null;
    
    if (error) {
      return (
        <EmptyState
          type="news"
          title="Unable to Load News"
          message="Please check your connection and try again."
          actionLabel="Retry"
          onAction={handleRefresh}
        />
      );
    }

    return (
      <EmptyState
        type="news"
        title="No Headlines"
        message="Check back later for the latest news."
      />
    );
  }, [isLoading, error, handleRefresh]);

  if (isLoading && !articles) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View
          style={[
            styles.skeletonContainer,
            {
              paddingTop: headerHeight + Spacing.xl,
              paddingBottom: tabBarHeight + Spacing.xl,
            },
          ]}
        >
          <NewsListSkeleton />
        </View>
        <FAB onPress={handleSearchPress} bottom={tabBarHeight + Spacing.lg} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={articles}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          flexGrow: 1,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
            progressViewOffset={headerHeight}
          />
        }
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />
      <FAB onPress={handleSearchPress} bottom={tabBarHeight + Spacing.lg} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  skeletonContainer: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
});
