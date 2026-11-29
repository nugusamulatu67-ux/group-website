export function memberAvatarUrl(member: { id: string; avatarUpdatedAt: string | null }) {
  if (!member.avatarUpdatedAt) return null;
  return `/api/members/${encodeURIComponent(member.id)}/avatar?v=${encodeURIComponent(member.avatarUpdatedAt)}`;
}
