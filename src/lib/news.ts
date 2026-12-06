import "server-only";
import type { NewsItem } from "./types";

const HN_BASE = "https://hacker-news.firebaseio.com/v0";
const REVALIDATE_SECONDS = 1800;

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
}

type HnItem = {
  id: number;
  type: string;
  title?: string;
  url?: string;
  score?: number;
  by?: string;
  time?: number;
  descendants?: number;
};

export async function getHackerNews(limit = 12): Promise<NewsItem[]> {
  const ids = await fetchJson<number[]>(`${HN_BASE}/topstories.json`);
  if (!Array.isArray(ids)) return [];
  const items = await Promise.all(ids.slice(0, limit).map(async (id) => {
    const item = await fetchJson<HnItem>(`${HN_BASE}/item/${id}.json`);
    if (!item || item.type !== "story" || !item.title) return null;
    const newsItem: NewsItem = {
      id: `hn-${item.id}`,
      source: "hackernews",
      title: item.title,
      url: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
      description: null,
      image: null,
      author: item.by ?? null,
      score: item.score ?? 0,
      comments: item.descendants ?? 0,
      publishedAt: item.time ? new Date(item.time * 1000).toISOString() : null,
      tags: [],
    };
    return newsItem;
  }));
  return items.filter((item): item is NewsItem => Boolean(item));
}

type DevToArticle = {
  id: number;
  title: string;
  url: string;
  description?: string;
  cover_image?: string | null;
  social_image?: string | null;
  public_reactions_count?: number;
  comments_count?: number;
  published_at?: string;
  tag_list?: string[];
  user?: { name?: string };
};

export async function getDevTo(limit = 12): Promise<NewsItem[]> {
  const data = await fetchJson<DevToArticle[]>("https://dev.to/api/articles?top=7&tag=programming");
  if (!Array.isArray(data)) return [];
  return data.slice(0, limit).map((article) => ({
    id: `devto-${article.id}`,
    source: "devto",
    title: article.title,
    url: article.url,
    description: article.description ?? null,
    image: article.cover_image ?? article.social_image ?? null,
    author: article.user?.name ?? null,
    score: article.public_reactions_count ?? 0,
    comments: article.comments_count ?? 0,
    publishedAt: article.published_at ?? null,
    tags: Array.isArray(article.tag_list) ? article.tag_list : [],
  }));
}

export async function getTechNews(): Promise<NewsItem[]> {
  const [hackerNews, devTo] = await Promise.all([getHackerNews(), getDevTo()]);
  return [...hackerNews, ...devTo];
}