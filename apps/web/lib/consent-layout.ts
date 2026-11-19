import { useEffect, type RefObject } from "react";
import { CONSENT_STORAGE_KEY, type Consent } from "./analytics";

export type ConsentLayout = "pending" | "decided";

// <html> 에 다는 속성 이름
export const CONSENT_LAYOUT_ATTR = "data-consent";

// 동의나 거절을 골랐으면 'decided', 아직 안 골랐으면 'pending'
export function consentLayoutFor(consent: Consent | null): ConsentLayout {
  return consent === "granted" || consent === "denied" ? "decided" : "pending";
}

export function applyConsentLayout(consent: Consent | null): void {
  document.documentElement.setAttribute(
    CONSENT_LAYOUT_ATTR,
    consentLayoutFor(consent),
  );
}

// <head> 에서 첫 페인트 전에 돈다. 저장된 동의 값만 읽어 <html> 속성을 쓰고 측정 스크립트는 싣지 않는다
export const CONSENT_BOOT_SCRIPT = `(function(){var v=null;try{v=localStorage.getItem(${JSON.stringify(CONSENT_STORAGE_KEY)})}catch(e){}document.documentElement.setAttribute(${JSON.stringify(CONSENT_LAYOUT_ATTR)},v==="granted"||v==="denied"?"decided":"pending")})()`;

// 띠가 빠지며 본문이 올라간 만큼 스크롤을 옮겨 보던 줄을 제자리에 둔다
export function scrollCompensation(
  mainTopBefore: number,
  mainTopAfter: number,
): number {
  return mainTopAfter - mainTopBefore;
}

// 요소 높이를 <html> 의 CSS 변수로 쓴다. ResizeObserver 가 없는 환경에서는 쓰지 않아 CSS 기본값이 남는다
export function useRootSizeVar(
  ref: RefObject<HTMLElement | null>,
  name: "--consent-band-h" | "--action-bar-h",
): void {
  useEffect(() => {
    const element = ref.current;
    if (typeof ResizeObserver === "undefined" || !element) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.setProperty(name, `${element.offsetHeight}px`);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty(name);
    };
  }, [ref, name]);
}
