import type { AccessContext, MemberSummary } from "./types";

export function isRestrictedMember(member: Pick<MemberSummary, "role" | "accessLevel"> | (AccessContext & { role: "admin" | "member" })) {
  return member.role !== "admin" && member.accessLevel === "restricted";
}

export function canWriteWorkspace(member: Pick<MemberSummary, "role" | "accessLevel">) {
  return !isRestrictedMember(member);
}
