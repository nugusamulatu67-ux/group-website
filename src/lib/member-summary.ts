import { memberAvatarUrl } from "./avatars";
import type { MemberSummary } from "./types";

export function toMemberSummary(member: {
  id: string;
  fullName: string;
  registrationNumber: string;
  role: "admin" | "member";
  accessLevel: "full" | "restricted";
  github: string | null;
  telegram: string | null;
  avatarUpdatedAt: string | null;
  mustChangePassword: boolean;
}): MemberSummary {
  return {
    id: member.id,
    fullName: member.fullName,
    registrationNumber: member.registrationNumber,
    role: member.role,
    accessLevel: member.accessLevel,
    github: member.github,
    telegram: member.telegram,
    avatarUrl: memberAvatarUrl(member),
    mustChangePassword: member.mustChangePassword,
  };
}
