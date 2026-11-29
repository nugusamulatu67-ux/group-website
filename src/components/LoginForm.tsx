"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to sign in.");
      router.replace(data.mustChangePassword ? "/profile?welcome=1" : "/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in.");
      setLoading(false);
    }
  }


  return (
    <form className="login-form" onSubmit={submit}>
      {error && <div className="login-error" role="alert">{error}</div>}
      <div className="field">
        <label htmlFor="identifier">Registration number</label>
        <input id="identifier" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="e.g. RU 1729/17" autoComplete="username" required />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <div style={{ position: "relative" }}>
          <input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" required style={{ paddingRight: 44 }} />
          <button type="button" className="icon-button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} style={{ position: "absolute", right: 5, top: 5 }}>{showPassword ? <EyeOff /> : <Eye />}</button>
        </div>
      </div>
      <button className="btn btn-primary btn-full" disabled={loading}>{loading ? "Signing you in..." : "Sign in to your workspace"}<ArrowRight /></button>
      <div className="login-security"><LockKeyhole />Secure, private access for your group only.</div>
    </form>
  );
}
