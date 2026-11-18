"use client";

import { useEffect, useRef, type Ref } from "react";
import { trackHistoryDoorView, type HistoryPlacement } from "../lib/analytics";

export const HISTORY_DOOR_LABEL = "월별 정산 이력";
export const HISTORY_DOOR_BADGE = "구독·출시 예정";

// 하단 바 맨 위 줄의 이력 입구 버튼. 잠김은 흐림 대신 표지 글로 알린다.
// 그려진 순간 노출 이벤트를 한 번 보낸다. 개발 모드에서 effect 가 두 번 돌아도 ref 로 막아 한 번만 보낸다
export function HistoryDoor({
  placement,
  uxKey,
  buttonRef,
  onOpen,
}: {
  placement: HistoryPlacement;
  uxKey: string;
  buttonRef?: Ref<HTMLButtonElement>;
  onOpen: () => void;
}) {
  const viewedRef = useRef(false);

  useEffect(() => {
    if (viewedRef.current) return;
    viewedRef.current = true;
    trackHistoryDoorView(placement);
  }, [placement]);

  // 두 span 사이 공백 글자가 없으면 버튼 글이 「이력구독」 으로 붙어 읽힌다
  return (
    <button
      type="button"
      ref={buttonRef}
      data-ux-key={uxKey}
      onClick={onOpen}
      className="flex h-11 w-full items-center gap-2 rounded-control border border-hairline bg-raised px-3 text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action"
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
      <span>{HISTORY_DOOR_LABEL}</span>{" "}
      <span className="ml-auto shrink-0 rounded-full border border-hairline px-2.5 py-0.5 text-meta font-normal text-ink-muted">
        {HISTORY_DOOR_BADGE}
      </span>
    </button>
  );
}
