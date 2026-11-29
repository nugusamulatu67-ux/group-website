"use client";

import { AlertTriangle } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}><div className="empty-state" style={{ maxWidth: 460, background: "white" }}><div className="empty-icon" style={{ background: "var(--orange-soft)", color: "var(--orange-dark)" }}><AlertTriangle /></div><h1 className="page-title" style={{ fontSize: 26 }}>Something interrupted the workflow.</h1><p>Please try again. Your saved group data has not been changed.</p><button className="btn btn-primary" onClick={reset}>Try again</button></div></main>;
}
