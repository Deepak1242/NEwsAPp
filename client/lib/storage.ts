import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Article, BookmarkedArticle } from "@/types/news";

const BOOKMARKS_KEY = "@newshub_bookmarks";
const CACHED_NEWS_KEY = "@newshub_cached_news";
const CACHE_TIMESTAMP_KEY = "@newshub_cache_timestamp";

export async function getBookmarks(): Promise<BookmarkedArticle[]> {
  try {
    const data = await AsyncStorage.getItem(BOOKMARKS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addBookmark(article: Article): Promise<void> {
  try {
    const bookmarks = await getBookmarks();
    const exists = bookmarks.some((b) => b.id === article.id);
    if (!exists) {
      const bookmarkedArticle: BookmarkedArticle = {
        ...article,
        bookmarkedAt: new Date().toISOString(),
      };
      bookmarks.unshift(bookmarkedArticle);
      await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    }
  } catch (error) {
    console.error("Error adding bookmark:", error);
  }
}

export async function removeBookmark(articleId: string): Promise<void> {
  try {
    const bookmarks = await getBookmarks();
    const filtered = bookmarks.filter((b) => b.id !== articleId);
    await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error removing bookmark:", error);
  }
}

export async function isBookmarked(articleId: string): Promise<boolean> {
  try {
    const bookmarks = await getBookmarks();
    return bookmarks.some((b) => b.id === articleId);
  } catch {
    return false;
  }
}

export async function getCachedNews(
  category?: string,
): Promise<Article[] | null> {
  try {
    const key = category ? `${CACHED_NEWS_KEY}_${category}` : CACHED_NEWS_KEY;
    const timestampKey = category
      ? `${CACHE_TIMESTAMP_KEY}_${category}`
      : CACHE_TIMESTAMP_KEY;

    const timestamp = await AsyncStorage.getItem(timestampKey);
    if (timestamp) {
      const cacheAge = Date.now() - parseInt(timestamp, 10);
      const fifteenMinutes = 15 * 60 * 1000;
      if (cacheAge > fifteenMinutes) {
        return null;
      }
    }

    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function setCachedNews(
  articles: Article[],
  category?: string,
): Promise<void> {
  try {
    const key = category ? `${CACHED_NEWS_KEY}_${category}` : CACHED_NEWS_KEY;
    const timestampKey = category
      ? `${CACHE_TIMESTAMP_KEY}_${category}`
      : CACHE_TIMESTAMP_KEY;

    await AsyncStorage.setItem(key, JSON.stringify(articles));
    await AsyncStorage.setItem(timestampKey, Date.now().toString());
  } catch (error) {
    console.error("Error caching news:", error);
  }
}
