"use client";

import { useMemo, useState } from "react";
import { BookOpen, Code2, ExternalLink, MonitorPlay, Search } from "lucide-react";
import { Reveal } from "@/components/ui/motion";
import { youtubeSearchUrl } from "@/lib/youtube";
import type { CatalogVideo, VideoCategory } from "@/lib/video-catalog";

const categoryMeta: Record<VideoCategory, { label: string; icon: typeof BookOpen; blurb: string }> = {
  study: { label: "Study", icon: BookOpen, blurb: "Concept explainers and full courses for your modules." },
  coding: { label: "Coding", icon: Code2, blurb: "Hands-on programming, tooling and project walkthroughs." },
};

export function VideoHubView({ videos }: { videos: CatalogVideo[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | VideoCategory>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((video) => {
      if (filter !== "all" && video.category !== filter) return false;
      if (!q) return true;
      return [video.title, video.channel, video.description, ...video.tags].join(" ").toLowerCase().includes(q);
    });
  }, [videos, query, filter]);

  return (
    <>
      <Reveal>
        <div className="page-intro">
          <div>
            <span className="eyebrow">Learn beyond the lecture</span>
            <h2 className="page-title">Your video study hub.</h2>
            <p className="page-subtitle">Hand-picked YouTube topics for study and coding. Search, filter and jump straight into a lesson.</p>
          </div>
          <div className="page-actions"><span className="badge badge-admin"><MonitorPlay />YouTube</span></div>
        </div>
      </Reveal>

      <div className="video-search">
        <Search />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search topics, channels or tags (e.g. SQL, calculus, React)..." aria-label="Search video topics" />
        {query.trim() && <a className="btn btn-primary btn-small" href={youtubeSearchUrl(query.trim())} target="_blank" rel="noreferrer">Search YouTube <ExternalLink /></a>}
      </div>

      <div className="filter-bar video-filters">
        {(["all", "study", "coding"] as const).map((value) => (
          <button key={value} className={`filter-chip ${filter === value ? "active" : ""}`} onClick={() => setFilter(value)}>
            {value === "all" ? "All videos" : categoryMeta[value].label}
            <span>{value === "all" ? videos.length : videos.filter((video) => video.category === value).length}</span>
          </button>
        ))}
      </div>

      {(["study", "coding"] as const).map((category, index) => {
        const items = filtered.filter((video) => video.category === category);
        if (!items.length) return null;
        const meta = categoryMeta[category];
        const Icon = meta.icon;
        return (
          <Reveal key={category} delay={index * 0.06}>
            <section className="video-section">
              <div className="section-heading"><div><h2><Icon />{meta.label} videos</h2><p>{meta.blurb}</p></div><span className="muted" style={{ fontSize: 11 }}>{items.length} topics</span></div>
              <div className="video-grid">
                {items.map((video) => (
                  <a className="card video-card" key={video.id} href={youtubeSearchUrl(video.query)} target="_blank" rel="noreferrer">
                    <div className={`video-card-icon ${category}`}><Icon /></div>
                    <div className="video-card-body">
                      <h3>{video.title}</h3>
                      <span className="video-channel">{video.channel}</span>
                      <p>{video.description}</p>
                      <div className="video-tags">{video.tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}</div>
                    </div>
                    <span className="video-card-cta">Watch <ExternalLink /></span>
                  </a>
                ))}
              </div>
            </section>
          </Reveal>
        );
      })}

      {!filtered.length && <div className="empty-state"><div className="empty-icon"><Search /></div><h3>No topics match “{query}”</h3><p>Try a different keyword, or search YouTube directly.</p><a className="btn btn-primary" href={youtubeSearchUrl(query)} target="_blank" rel="noreferrer">Search YouTube <ExternalLink /></a></div>}
    </>
  );
}