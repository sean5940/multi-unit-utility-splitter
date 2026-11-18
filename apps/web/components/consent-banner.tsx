"use client";

import { useEffect, useRef, useSyncExternalStore, type JSX } from "react";
import {
  getConsent,
  loadGtag,
  onConsentChange,
  setConsent,
  subscribeConsent,
} from "../lib/analytics";
import { uxKeys } from "../lib/ux-keys";

const buttonClass =
  "h-11 flex-1 rounded-control border border-hairline bg-raised text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action";

const defaultDataNote = "호실 이름과 눈금은 이 브라우저에만 저장됩니다.";

// 동의를 아직 정하지 않았을 때만 하단에 붙는 띠. 서버 HTML 과 hydration 전에는 그리지 않는다
// dataNote 는 본문 마지막 문장(입력값을 어디에 두는지)만 바꾼다. 퇴실 페이지는 저장하지 않는다는 문장을 넘긴다
export function ConsentBanner({
  dataNote,
}: { dataNote?: string } = {}): JSX.Element | null {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsent,
    () => undefined,
  );

  // 이미 동의한 재방문이면 화면을 열 때 gtag 를 싣는다. 동의 전·거절이면 loadGtag 가 아무것도 하지 않는다
  useEffect(() => {
    loadGtag();
  }, []);

  // 어느 탭에서 동의를 정하든 띠가 닫힌다. 포커스가 띠 안에 있었으면 페이지 제목으로 옮겨
  // 포커스를 잃지 않게 한다. 하단 띠에서 누른 사람의 스크롤 위치는 그대로 둔다
  const bannerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    return onConsentChange(() => {
      if (!bannerRef.current?.contains(document.activeElement)) return;
      const heading =
        document.querySelector<HTMLElement>("main h1") ??
        document.querySelector<HTMLElement>("h1");
      if (heading === null) return;
      if (heading.getAttribute("tabindex") === null) heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    });
  }, []);

  if (consent !== null) return null;

  return (
    <div
      ref={bannerRef}
      className="flex flex-col gap-3 border-b border-divider px-4 py-3"
    >
      <p className="text-label text-ink">
        방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 동의하지 않아도
        계산기는 그대로 쓸 수 있습니다. {dataNote ?? defaultDataNote}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          data-ux-key={uxKeys.multiUnitUtilitySplitterI201ConsentReject}
          onClick={() => setConsent("denied")}
          className={buttonClass}
        >
          거절
        </button>
        <button
          type="button"
          data-ux-key={uxKeys.multiUnitUtilitySplitterI201ConsentAccept}
          data-sdlc-consent="accept"
          onClick={() => setConsent("granted")}
          className={buttonClass}
        >
          동의
        </button>
      </div>
    </div>
  );
}
