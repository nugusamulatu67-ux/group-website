"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ImagePlus, LoaderCircle, Trash2, Upload, X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import type { MemberSummary } from "@/lib/types";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function readImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("The selected image could not be read.")); };
    image.src = url;
  });
}

async function resizeAvatar(file: File) {
  if (!ACCEPTED_TYPES.includes(file.type)) throw new Error("Choose a JPG, PNG or WebP image.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Choose an image smaller than 10 MB.");
  const image = await readImage(file);
  const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not prepare this image.");
  context.fillStyle = "#f8f7f2";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.86);
}

export function AvatarForm({ member }: { member: MemberSummary }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function chooseFile(file?: File) {
    if (!file) return;
    setError(""); setSuccess(false); setBusy(true);
    try {
      setPreview(await resizeAvatar(file));
      setFileName(file.name);
    } catch (caught) {
      setPreview(""); setFileName("");
      setError(caught instanceof Error ? caught.message : "Choose another profile picture.");
    } finally {
      setBusy(false);
    }
  }

  function cancelPreview() {
    setPreview(""); setFileName(""); setError(""); setSuccess(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function save() {
    if (!preview) return;
    setBusy(true); setError(""); setSuccess(false);
    try {
      const response = await fetch("/api/profile/avatar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl: preview }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save your profile picture.");
      cancelPreview();
      setSuccess(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save your profile picture.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true); setError(""); setSuccess(false);
    try {
      const response = await fetch("/api/profile/avatar", { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to remove your profile picture.");
      cancelPreview();
      setSuccess(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to remove your profile picture.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card form-card avatar-form-card">
      <div className="avatar-form-heading">
        <Avatar name={member.fullName} src={preview || member.avatarUrl} size="xl" />
        <div><h2>Profile picture</h2><p>Help your teammates recognise you across the workspace.</p></div>
      </div>
      {error && <div className="form-message error" role="alert">{error}</div>}
      {success && <div className="form-message"><CheckCircle2 size={14} style={{ verticalAlign: "middle", marginRight: 5 }} />Your profile picture has been updated.</div>}
      <input ref={inputRef} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => chooseFile(event.target.files?.[0])} aria-label="Choose a profile picture" />
      <div className="avatar-form-actions">
        <button type="button" className="btn btn-secondary" onClick={() => inputRef.current?.click()} disabled={busy}>{busy ? <LoaderCircle className="spin" /> : <ImagePlus />}{preview ? "Choose another" : "Choose photo"}</button>
        {preview && <><button type="button" className="btn btn-ghost" onClick={cancelPreview} disabled={busy}><X />Cancel</button><button type="button" className="btn btn-primary" onClick={save} disabled={busy}><Upload />Save picture</button></>}
        {!preview && member.avatarUrl && <button type="button" className="btn btn-ghost avatar-remove" onClick={remove} disabled={busy}><Trash2 />Remove</button>}
      </div>
      <div className="avatar-form-foot"><span>{fileName || "JPG, PNG or WebP · up to 10 MB"}</span><span>Automatically resized to 512 px</span></div>
    </section>
  );
}
