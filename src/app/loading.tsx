export default function Loading() {
  return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--paper)" }}><div className="empty-icon"><span className="spin" style={{ width: 24, height: 24, border: "2px solid var(--sage-mid)", borderTopColor: "var(--ink)", borderRadius: "50%" }} /></div></div>;
}
