"use client";

import { useState } from "react";
import { Play, MonitorPlay } from "lucide-react";
import { youtubeThumb, youtubeWatchUrl } from "@/lib/youtube";

export function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className="youtube-embed">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="youtube-thumb">
      <button type="button" className="youtube-thumb-btn" onClick={() => setPlaying(true)} aria-label={`Play ${title}`}>
        <img src={youtubeThumb(id)} alt="" loading="lazy" decoding="async" />
        <span className="youtube-play"><Play /></span>
      </button>
      <span className="youtube-badge"><MonitorPlay />YouTube</span>
      <a className="youtube-open" href={youtubeWatchUrl(id)} target="_blank" rel="noreferrer">Open</a>
    </div>
  );
}