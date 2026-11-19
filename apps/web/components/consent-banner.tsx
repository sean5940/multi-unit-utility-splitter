"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type JSX,
} from "react";
import {
  getConsent,
  loadGtag,
  onConsentChange,
  setConsent,
  subscribeConsent,
} from "../lib/analytics";
import {
  applyConsentLayout,
  scrollCompensation,
  useRootSizeVar,
} from "../lib/consent-layout";
import { uxKeys } from "../lib/ux-keys";

const buttonClass =
  "h-11 flex-1 rounded-control border border-hairline bg-raised text-body font-medium text-ink";

const defaultDataNote = "호실 이름과 눈금은 이 브라우저에만 저장됩니다.";

// 머리줄 바로 아래 흐름 안에 놓이고 스크롤하면 화면 맨 위에 붙는 동의 띠.
// 서버 HTML 과 hydration 첫 렌더는 늘 띠를 그린다. 동의가 이미 정해졌으면 첫 페인트 전에
// <html data-consent> 와 CSS 가 띠를 숨기고, 마운트 뒤 렌더에서 띠가 DOM 에서 빠진다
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

  // 부트 스크립트가 쓴 배치 속성을 마운트 때 이 탭의 동의 값으로 한 번 더 맞춘다.
  // 저장소에 못 쓰고 메모리에만 남은 동의도 여기서 decided 가 된다
  useEffect(() => {
    applyConsentLayout(getConsent());
  }, []);

  const bannerRef = useRef<HTMLDivElement>(null);
  useRootSizeVar(bannerRef, "--consent-band-h");

  // 어느 탭에서 동의를 정하든 띠가 닫힌다. 포커스가 띠 안에 있었으면 페이지 제목으로 옮겨
  // 포커스를 잃지 않게 한다. 띠가 빠지기 전 본문 위끝을 재 두고 닫은 뒤 그만큼 스크롤을 옮긴다
  const mainTopBefore = useRef<number | null>(null);
  useEffect(() => {
    return onConsentChange(() => {
      const banner = bannerRef.current;
      if (banner === null) return;
      if (banner.contains(document.activeElement)) {
        const heading =
          document.querySelector<HTMLElement>("main h1") ??
          document.querySelector<HTMLElement>("h1");
        if (heading !== null) {
          if (heading.getAttribute("tabindex") === null) heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      }
      mainTopBefore.current =
        document.querySelector("main")?.getBoundingClientRect().top ?? null;
    });
  }, []);

  // 띠가 DOM 에서 빠진 직후, 그리기 전에 배치를 바꾸고 본문이 올라간 만큼 스크롤을 옮긴다
  useLayoutEffect(() => {
    const before = mainTopBefore.current;
    if (consent == null || before === null) return;
    mainTopBefore.current = null;
    applyConsentLayout(consent);
    const after =
      document.querySelector("main")?.getBoundingClientRect().top ?? before;
    window.scrollBy(0, scrollCompensation(before, after));
  }, [consent]);

  if (consent != null) return null;

  return (
    <div
      ref={bannerRef}
      data-consent-band
      data-ux-key={uxKeys.epic2026111901ConsentBand}
      className="sticky top-0 z-10 border-b border-divider bg-raised text-ink focus-on-paper"
    >
      <div className="content-frame flex flex-col gap-2 py-2">
        <p
          data-ux-key={uxKeys.epic2026111901ConsentText}
          className="text-meta leading-snug text-ink-muted"
        >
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
    </div>
  );
}
