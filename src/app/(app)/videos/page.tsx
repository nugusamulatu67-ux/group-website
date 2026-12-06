import type { Metadata } from "next";
import { VideoHubView } from "@/components/videos/VideoHubView";
import { videoCatalog } from "@/lib/video-catalog";

export const metadata: Metadata = { title: "Video hub" };
export const dynamic = "force-dynamic";

export default function VideosPage() {
  return <VideoHubView videos={videoCatalog} />;
}