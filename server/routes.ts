import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { createHash } from "crypto";

const MEDIASTACK_API_KEY = process.env.MEDIASTACK_API_KEY;
const MEDIASTACK_BASE_URL = "http://api.mediastack.com/v1";

interface MediaStackArticle {
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  source: string;
  image: string | null;
  category: string;
  language: string;
  country: string;
  published_at: string;
}

interface MediaStackResponse {
  pagination: {
    limit: number;
    offset: number;
    count: number;
    total: number;
  };
  data: MediaStackArticle[];
}

interface NewsCache {
  data: any;
  timestamp: number;
}

const newsCache = new Map<string, NewsCache>();
const CACHE_DURATION = 5 * 60 * 1000;

function getCacheKey(category?: string, keywords?: string): string {
  return `${category || "all"}_${keywords || "none"}`;
}

function getFromCache(key: string): any | null {
  const cached = newsCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  newsCache.delete(key);
  return null;
}

function setCache(key: string, data: any): void {
  newsCache.set(key, { data, timestamp: Date.now() });
}

async function fetchFromMediaStack(
  category?: string,
  keywords?: string,
  limit: number = 25,
): Promise<{ data: any[]; pagination: any }> {
  if (!MEDIASTACK_API_KEY) {
    throw new Error("MEDIASTACK_API_KEY is not configured");
  }

  const params = new URLSearchParams({
    access_key: MEDIASTACK_API_KEY,
    languages: "en",
    limit: limit.toString(),
    sort: "published_desc",
  });

  if (category && category !== "general") {
    params.append("categories", category);
  }

  if (keywords) {
    params.append("keywords", keywords);
  }

  const url = `${MEDIASTACK_BASE_URL}/news?${params.toString()}`;

  console.log(`Fetching from MediaStack: ${url.replace(MEDIASTACK_API_KEY, "***")}`);

  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    console.error("MediaStack API error:", errorText);
    throw new Error(`MediaStack API error: ${response.status}`);
  }

  const result: MediaStackResponse = await response.json();

  if ((result as any).error) {
    console.error("MediaStack API error:", (result as any).error);
    throw new Error((result as any).error.message || "MediaStack API error");
  }

  // Deduplicate articles based on URL AND title (for syndicated content)
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();

  const uniqueArticles = (result.data || []).filter((article) => {
    // Skip if no URL or title
    if (!article.url || !article.title) {
      return false;
    }

    // Skip if URL already seen
    if (seenUrls.has(article.url)) {
      return false;
    }

    // Skip if title already seen (syndicated content)
    const normalizedTitle = article.title.toLowerCase().trim();
    if (seenTitles.has(normalizedTitle)) {
      return false;
    }

    seenUrls.add(article.url);
    seenTitles.add(normalizedTitle);
    return true;
  });

  const articles = uniqueArticles.map((article) => ({
    // Use SHA256 hash of URL for unique, stable ID
    id: createHash("sha256").update(article.url).digest("hex").slice(0, 24),
    title: article.title,
    description: article.description,
    url: article.url,
    source: article.source,
    image: article.image,
    category: article.category || "general",
    language: article.language,
    country: article.country,
    published_at: article.published_at,
    author: article.author,
  }));

  return {
    data: articles,
    pagination: {
      ...result.pagination,
      count: articles.length,  // Update count to reflect deduplicated results
    },
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/news", async (req: Request, res: Response) => {
    try {
      const category = req.query.category as string | undefined;
      const cacheKey = getCacheKey(category);

      const cached = getFromCache(cacheKey);
      if (cached) {
        console.log(`Returning cached news for: ${cacheKey}`);
        return res.json(cached);
      }

      const result = await fetchFromMediaStack(category);
      setCache(cacheKey, result);

      res.json(result);
    } catch (error) {
      console.error("Error fetching news:", error);
      res.status(500).json({
        error: "Failed to fetch news",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  app.get("/api/news/search", async (req: Request, res: Response) => {
    try {
      const keywords = req.query.q as string;

      if (!keywords || keywords.trim().length === 0) {
        return res.status(400).json({ error: "Search query is required" });
      }

      const cacheKey = getCacheKey(undefined, keywords);

      const cached = getFromCache(cacheKey);
      if (cached) {
        console.log(`Returning cached search results for: ${keywords}`);
        return res.json(cached);
      }

      const result = await fetchFromMediaStack(undefined, keywords.trim());
      setCache(cacheKey, result);

      res.json(result);
    } catch (error) {
      console.error("Error searching news:", error);
      res.status(500).json({
        error: "Failed to search news",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      apiKeyConfigured: !!MEDIASTACK_API_KEY,
    });
  });

  const httpServer = createServer(app);

  return httpServer;
}
