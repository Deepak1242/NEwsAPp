import React, { useCallback, useState, useEffect } from "react";
import { FlatList, View, StyleSheet, Platform, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";

import { ArticleCard } from "@/components/ArticleCard";
import { EmptyState } from "@/components/EmptyState";
import { FAB } from "@/components/FAB";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getBookmarks, removeBookmark } from "@/lib/storage";
import type { BookmarkedArticle, Article } from "@/types/news";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface SwipeableRowProps {
  article: BookmarkedArticle;
  onPress: () => void;
  onDelete: () => void;
}

function SwipeableRow({ article, onPress, onDelete }: SwipeableRowProps) {
  const { theme } = useTheme();
  const translateX = useSharedValue(0);

  const deleteAction = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onDelete();
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-5, 5])
    .onUpdate((event) => {
      if (event.translationX < 0) {
        translateX.value = Math.max(event.translationX, -80);
      }
    })
    .onEnd((event) => {
      if (translateX.value < -60) {
        translateX.value = withTiming(-80);
      } else {
        translateX.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleDeletePress = () => {
    translateX.value = withTiming(0);
    runOnJS(deleteAction)();
  };

  return (
    <View style={styles.swipeableContainer}>
      <Pressable
        style={[styles.deleteAction, { backgroundColor: theme.error }]}
        onPress={handleDeletePress}
      >
        <Feather name="trash-2" size={20} color="#FFFFFF" />
      </Pressable>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={animatedStyle}>
          <ArticleCard article={article} onPress={onPress} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export default function BookmarksScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  
  const [bookmarks, setBookmarks] = useState<BookmarkedArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadBookmarks = useCallback(async () => {
    setIsLoading(true);
    const data = await getBookmarks();
    setBookmarks(data);
    setIsLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBookmarks();
    }, [loadBookmarks]),
  );

  const handleArticlePress = useCallback((article: Article) => {
    navigation.navigate("ArticleDetail", { article });
  }, [navigation]);

  const handleDelete = useCallback(async (articleId: string) => {
    await removeBookmark(articleId);
    setBookmarks((prev) => prev.filter((b) => b.id !== articleId));
  }, []);

  const handleSearchPress = useCallback(() => {
    navigation.navigate("Search");
  }, [navigation]);

  const renderItem = useCallback(
    ({ item }: { item: BookmarkedArticle }) => (
      <SwipeableRow
        article={item}
        onPress={() => handleArticlePress(item)}
        onDelete={() => handleDelete(item.id)}
      />
    ),
    [handleArticlePress, handleDelete],
  );

  const renderEmpty = useCallback(() => {
    if (isLoading) return null;

    return (
      <EmptyState
        type="bookmarks"
        title="No Bookmarks Yet"
        message="Save articles to read later by tapping the bookmark icon."
      />
    );
  }, [isLoading]);

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={bookmarks}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          flexGrow: 1,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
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
  swipeableContainer: {
    position: "relative",
    marginBottom: Spacing.md,
  },
  deleteAction: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: Spacing.md,
    width: 70,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
});
