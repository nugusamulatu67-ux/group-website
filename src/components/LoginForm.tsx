"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronRight, Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { developerPortrait, permanentMembers } from "@/lib/permanent-members";

export function LoginForm({ avatars = {} }: { avatars?: Record<string, string> }) {
  const router = useRouter();
  const passwordRef = useRef<HTMLInputElement>(null);
  const [selectedRegistration, setSelectedRegistration] = useState("");
  const [manualEntry, setManualEntry] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const selectedMember = permanentMembers.find((member) => member.registrationNumber === selectedRegistration);
  const avatarFor = (registrationNumber: string) => avatars[registrationNumber] ?? (registrationNumber === "1729/17" ? developerPortrait : null);

  useEffect(() => {
    if (selectedMember) passwordRef.current?.focus();
  }, [selectedMember]);

  function selectMember(registrationNumber: string) {
    setSelectedRegistration(registrationNumber);
    setIdentifier(registrationNumber);
    setPassword("");
    setError("");
    setShowPassword(false);
    setManualEntry(false);
  }

  function useRegistrationNumber() {
    setSelectedRegistration("");
    setIdentifier("");
    setPassword("");
    setError("");
    setManualEntry(true);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: selectedMember?.registrationNumber ?? identifier, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to sign in.");
      router.replace(data.mustChangePassword ? "/profile?welcome=1" : "/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in.");
      setLoading(false);
      passwordRef.current?.focus();
    }
  }

  return (
    <div className="login-entry">
      {!selectedMember && !manualEntry && <div className="quick-login">
        <div className="quick-login-heading"><span>Permanent group members</span><small>Choose your name to continue</small></div>
        <div className="quick-member-list">
          {permanentMembers.map((member) => <button type="button" className="quick-member" key={member.registrationNumber} onClick={() => selectMember(member.registrationNumber)}>
            <Avatar name={member.fullName} src={avatarFor(member.registrationNumber)} size="md" />
            <span><strong>{member.fullName}</strong><small>{member.role === "admin" ? "Group admin" : "Permanent member"}</small></span>
            <ChevronRight />
          </button>)}
        </div>
        <button type="button" className="manual-login-link" onClick={useRegistrationNumber}><UserRound />Use a registration number instead</button>
      </div>}

      <form className="login-form" onSubmit={submit}>
        {error && <div className="login-error" role="alert">{error}</div>}
        {selectedMember && <div className="selected-member">
          <Avatar name={selectedMember.fullName} src={avatarFor(selectedMember.registrationNumber)} size="lg" />
          <div><span>Signing in as</span><strong>{selectedMember.fullName}</strong></div>
          <button type="button" onClick={() => { setSelectedRegistration(""); setIdentifier(""); setPassword(""); setError(""); }}>Change</button>
        </div>}
        {manualEntry && <div className="field">
          <div className="manual-entry-heading"><label htmlFor="identifier">Registration number</label><button type="button" onClick={() => { setManualEntry(false); setIdentifier(""); setPassword(""); setError(""); }}>Back to member list</button></div>
          <input id="identifier" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="e.g. RU 1729/17" autoComplete="username" required autoFocus />
        </div>}
        {(selectedMember || manualEntry) && <div className="field">
          <label htmlFor="password">{selectedMember ? "Your password" : "Password"}</label>
          <div style={{ position: "relative" }}>
            <input ref={passwordRef} id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" required style={{ paddingRight: 44 }} />
            <button type="button" className="icon-button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} style={{ position: "absolute", right: 5, top: 5 }}>{showPassword ? <EyeOff /> : <Eye />}</button>
          </div>
        </div>}
        {(selectedMember || manualEntry) && <button className="btn btn-primary btn-full" disabled={loading}>{loading ? "Signing you in..." : "Sign in to your workspace"}<ArrowRight /></button>}
        {(selectedMember || manualEntry) && <div className="login-security"><LockKeyhole />Secure, private access for your group only.</div>}
      </form>
    </div>
  );
}
