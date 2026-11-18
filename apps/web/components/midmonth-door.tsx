"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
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
