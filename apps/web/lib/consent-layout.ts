import type { RefObject } from "react";
import type { Consent } from "./analytics";

export type ConsentLayout = "pending" | "decided";

// <html> 에 다는 속성 이름
export const CONSENT_LAYOUT_ATTR = "data-consent";

// 스텁: 늘 'pending'. 실제 판정은 TASK-2 가 쓴다
export function consentLayoutFor(_consent: Consent | null): ConsentLayout {
  return "pending";
}

// 스텁: 아무것도 하지 않는다. TASK-2 가 채운다
export function applyConsentLayout(_consent: Consent | null): void {
  // TASK-2 가 채운다
}

// 스텁: 빈 글자. TASK-2 가 채운다
export const CONSENT_BOOT_SCRIPT: string = "";

// 스텁: 늘 0. TASK-2 가 mainTopAfter - mainTopBefore 로 채운다
export function scrollCompensation(
  _mainTopBefore: number,
  _mainTopAfter: number,
): number {
  return 0;
}

// 스텁: 아무것도 하지 않는다(훅을 부르지 않는다). TASK-2 가 채운다
export function useRootSizeVar(
  _ref: RefObject<HTMLElement | null>,
  _name: "--consent-band-h" | "--action-bar-h",
): void {
  // TASK-2 가 채운다
}
