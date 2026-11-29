import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Brand } from "@/components/ui/Brand";

export default function NotFound() {
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "var(--paper)" }}><div style={{ textAlign: "center", maxWidth: 430 }}><Brand /><div className="empty-icon" style={{ marginTop: 55 }}><Compass /></div><h1 className="page-title">This page took a different path.</h1><p className="page-subtitle" style={{ margin: "0 auto 24px" }}>The page may have moved, or the item may no longer be in your workspace.</p><Link href="/dashboard" className="btn btn-primary"><ArrowLeft />Back to overview</Link></div></main>;
}
