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
    error?: { message: string };
}

// In-memory cache (resets on cold start, but helps with warm instances)
const newsCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000;

function getCacheKey(category?: string): string {
    return category || "all";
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

async function fetchFromMediaStack(category?: string, limit: number = 25) {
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

    const url = `${MEDIASTACK_BASE_URL}/news?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`MediaStack API error: ${response.status}`);
    }

    const result: MediaStackResponse = await response.json();

    if (result.error) {
        throw new Error(result.error.message || "MediaStack API error");
    }

    // Deduplicate articles based on URL AND title
    const seenUrls = new Set<string>();
    const seenTitles = new Set<string>();

    const uniqueArticles = (result.data || []).filter((article) => {
        if (!article.url || !article.title) return false;
        if (seenUrls.has(article.url)) return false;
        const normalizedTitle = article.title.toLowerCase().trim();
        if (seenTitles.has(normalizedTitle)) return false;
        seenUrls.add(article.url);
        seenTitles.add(normalizedTitle);
        return true;
    });

    const articles = uniqueArticles.map((article) => ({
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
        pagination: { ...result.pagination, count: articles.length },
    };
}

export default async function handler(req: any, res: any) {
    // CORS headers
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.status(200).end();
    }

    try {
        const category = req.query.category as string | undefined;
        const cacheKey = getCacheKey(category);

        const cached = getFromCache(cacheKey);
        if (cached) {
            return res.status(200).json(cached);
        }

        const result = await fetchFromMediaStack(category);
        setCache(cacheKey, result);

        res.status(200).json(result);
    } catch (error) {
        console.error("Error fetching news:", error);
        res.status(500).json({
            error: "Failed to fetch news",
            message: error instanceof Error ? error.message : "Unknown error",
        });
    }
}
