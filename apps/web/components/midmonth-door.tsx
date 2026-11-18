"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import {
  createMidmonthViewTracker,
  onConsentChange,
  type MidmonthViewTracker,
} from "../lib/analytics";
import { uxKeys } from "../lib/ux-keys";

export const MIDMONTH_DOOR_LABEL = "달 중간 입주·퇴실 날짜 반영";
export const MIDMONTH_DOOR_BADGE = "구독·출시 예정";

// 호실 목록 아래 본문에 늘 있는 달 중간 입주·퇴실 입구 버튼. 잠김은 흐림 대신 표지 글로 알린다.
// 이름이 길어 표지를 이름 아래 줄로 내린다. 바깥 ref 도 이 버튼을 가리켜서 창을 닫으면 부모가 포커스를 여기로 돌린다
export const MidmonthDoor = forwardRef<
  HTMLButtonElement,
  { onOpen: () => void }
>(function MidmonthDoor({ onOpen }, ref) {
  const innerRef = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => innerRef.current as HTMLButtonElement);
  const trackerRef = useRef<MidmonthViewTracker | null>(null);

  // 입구가 처음 절반 이상 보였고 이 탭에서 동의했을 때 노출 이벤트를 방문당 한 번 보낸다.
  // tracker 를 ref 에 두어 effect 를 풀고 다시 걸어도 이미 보낸 노출을 또 보내지 않는다.
  // 다른 탭에서 한 동의와 거절에는 아무것도 하지 않는다
  useEffect(() => {
    trackerRef.current ??= createMidmonthViewTracker();
    const tracker = trackerRef.current;
    // 언마운트 뒤에 늦게 도착한 보임 콜백과 동의 알림은 무시한다. hydration 뒤 다시 마운트돼도 노출이 두 번 나가지 않게 하려는 것이다
    let active = true;
    const offConsent = onConsentChange((consent, origin) => {
      if (active && origin === "this_tab" && consent === "granted") {
        tracker.onConsentGranted();
      }
    });

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === "undefined") {
      // 보임을 잴 수 없는 환경에서는 마운트하면 보인 것으로 친다
      tracker.markVisible();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (!active) return;
          if (entries.some((entry) => entry.intersectionRatio >= 0.5)) {
            tracker.markVisible();
            observer?.disconnect();
          }
        },
        { threshold: 0.5 },
      );
      observer.observe(innerRef.current!);
    }

    return () => {
      active = false;
      offConsent();
      observer?.disconnect();
    };
  }, []);

  // 두 span 사이 공백 글자가 없으면 버튼 글이 「반영구독」 으로 붙어 읽힌다
  return (
    <button
      type="button"
      ref={innerRef}
      data-ux-key={uxKeys.multiUnitUtilitySplitterI701MidmonthDoor}
      onClick={onOpen}
      className="flex min-h-16 w-full items-center gap-3 rounded-control border border-hairline bg-raised px-3 py-2 text-left text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4.5" y="9" width="11" height="7.5" rx="2" />
        <path d="M7 9V6.5a3 3 0 016 0V9" />
      </svg>
      <span className="flex flex-col items-start gap-1">
        <span>{MIDMONTH_DOOR_LABEL}</span>{" "}
        <span className="rounded-full border border-hairline px-2.5 py-0.5 text-meta font-normal text-ink-muted">
          {MIDMONTH_DOOR_BADGE}
        </span>
      </span>
    </button>
  );
});
