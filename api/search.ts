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

async function searchMediaStack(keywords: string, limit: number = 25) {
    if (!MEDIASTACK_API_KEY) {
        throw new Error("MEDIASTACK_API_KEY is not configured");
    }

    const params = new URLSearchParams({
        access_key: MEDIASTACK_API_KEY,
        languages: "en",
        limit: limit.toString(),
        sort: "published_desc",
        keywords: keywords,
    });

    const url = `${MEDIASTACK_BASE_URL}/news?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`MediaStack API error: ${response.status}`);
    }

    const result: MediaStackResponse = await response.json();

    if (result.error) {
        throw new Error(result.error.message || "MediaStack API error");
    }

    // Deduplicate articles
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
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.status(200).end();
    }

    try {
        const keywords = req.query.q as string;

        if (!keywords || keywords.trim().length === 0) {
            return res.status(400).json({ error: "Search query is required" });
        }

        const result = await searchMediaStack(keywords.trim());
        res.status(200).json(result);
    } catch (error) {
        console.error("Error searching news:", error);
        res.status(500).json({
            error: "Failed to search news",
            message: error instanceof Error ? error.message : "Unknown error",
        });
    }
}
