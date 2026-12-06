"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, MessageSquare, Newspaper, Search, TrendingUp } from "lucide-react";
import { Reveal } from "@/components/ui/motion";
import { relativeDate } from "@/lib/format";
import type { NewsItem, NewsSource } from "@/lib/types";

const sourceLabel: Record<NewsSource, string> = {
  hackernews: "Hacker News",
  devto: "Dev.to",
};

export function NewsView({ items }: { items: NewsItem[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | NewsSource>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== "all" && item.source !== filter) return false;
      if (!q) return true;
      return [item.title, item.description ?? "", item.author ?? "", ...item.tags].join(" ").toLowerCase().includes(q);
    });
  }, [items, query, filter]);

  return (
    <>
      <Reveal>
        <div className="page-intro">
          <div>
            <span className="eyebrow">Stay current</span>
            <h2 className="page-title">Tech news, in one place.</h2>
            <p className="page-subtitle">Fresh headlines from Hacker News and Dev.to, fetched automatically. No key, no noise.</p>
          </div>
          <div className="page-actions"><span className="badge badge-admin"><TrendingUp />Live</span></div>
        </div>
      </Reveal>

      <div className="video-search">
        <Search />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search headlines, topics or authors..." aria-label="Search tech news" />
      </div>

      <div className="filter-bar video-filters">
        {(["all", "hackernews", "devto"] as const).map((value) => (
          <button key={value} className={`filter-chip ${filter === value ? "active" : ""}`} onClick={() => setFilter(value)}>
            {value === "all" ? "All sources" : sourceLabel[value]}
            <span>{value === "all" ? items.length : items.filter((item) => item.source === value).length}</span>
          </button>
        ))}
      </div>

      {filtered.length ? <div className="news-grid">{filtered.map((item) => (
        <a className="card news-card" key={item.id} href={item.url} target="_blank" rel="noreferrer">
          <div className={`news-card-media ${item.image ? "" : "news-fallback"}`}>
            {item.image ? <img src={item.image} alt="" loading="lazy" decoding="async" /> : <Newspaper />}
          </div>
          <div className="news-card-body">
            <div className="news-card-meta">
              <span className={`news-source ${item.source}`}>{sourceLabel[item.source]}</span>
              {item.score > 0 && <span className="news-stat"><TrendingUp />{item.score}</span>}
              {item.comments > 0 && <span className="news-stat"><MessageSquare />{item.comments}</span>}
            </div>
            <h3>{item.title}</h3>
            {item.description && <p>{item.description}</p>}
            <div className="news-card-foot">
              <span>{item.author ?? sourceLabel[item.source]}</span>
              {item.publishedAt && <span>{relativeDate(item.publishedAt)}</span>}
              <ArrowUpRight />
            </div>
          </div>
        </a>
      ))}</div> : <div className="empty-state"><div className="empty-icon"><Search /></div><h3>No headlines match “{query}”</h3><p>Try a different keyword or switch the source filter.</p></div>}
    </>
  );
}