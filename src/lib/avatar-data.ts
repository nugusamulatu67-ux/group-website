import "server-only";

export type AvatarImage = { dataUrl: string; mime: string; bytes: Buffer };

export function parseAvatarDataUrl(value: string): AvatarImage {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) throw new Error("Use a valid JPG, PNG or WebP profile picture.");
  const [, mime, base64] = match;
  const bytes = Buffer.from(base64, "base64");
  if (!bytes.length || bytes.length > 525_000) throw new Error("Choose a profile picture smaller than 500 KB.");
  const validSignature = mime === "image/jpeg"
    ? bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    : mime === "image/png"
      ? bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
      : bytes.length >= 12 && bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP";
  if (!validSignature) throw new Error("The selected file is not a valid JPG, PNG or WebP image.");
  return { dataUrl: value, mime, bytes };
}
