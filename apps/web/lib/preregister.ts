import type { Plan } from "./plan";

export const PREREGISTER_TIMEOUT_MS = 10_000;

export type PreregisterResult =
  { ok: true } | { ok: false; reason: "invalid_email" | "offline" | "server" };

// 스텁: 이메일 검사와 Firestore 쓰기는 TASK-2 가 채운다
export function isValidEmail(_email: string): boolean {
  return false;
}

export function submitPreregistration(
  _email: string,
  _plan: Plan | null,
): Promise<PreregisterResult> {
  return Promise.resolve({ ok: false, reason: "server" });
}
