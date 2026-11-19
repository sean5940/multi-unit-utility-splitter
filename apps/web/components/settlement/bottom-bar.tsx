"use client";

import { formatWon } from "../../lib/format";
import { uxKeys } from "../../lib/ux-keys";

// total 이 null 이면 금액이 하나라도 안 나온 상태라 합계를 「계산 전」 으로 두고 주 행동을 막는다
export function BottomBar({
  total,
  onOpenNotice,
}: {
  total: number | null;
  onOpenNotice: () => void;
}) {
  return (
    <div className="flex items-center gap-4 py-2 wide:justify-end">
      <div className="flex shrink-0 flex-col" aria-live="polite">
        <span
          data-ux-key={uxKeys.epic2026111901BarTotalLabel}
          className="text-meta text-on-panel-muted"
        >
          합계
        </span>
        <span
          data-ux-key={uxKeys.multiUnitUtilitySplitterI201TotalAmount}
          className={
            total === null
              ? "text-body text-on-panel-muted"
              : "text-amount font-bold text-on-panel tabular-nums"
          }
        >
          {total === null ? "계산 전" : formatWon(total)}
        </span>
      </div>
      <button
        type="button"
        data-ux-key={uxKeys.multiUnitUtilitySplitterI201NoticeOpen}
        disabled={total === null}
        onClick={onOpenNotice}
        className="h-13 flex-1 rounded-control wide:w-70 wide:flex-none border border-on-action bg-action text-body font-bold text-on-action disabled:border-panel-raised disabled:bg-panel-raised disabled:text-on-panel-muted"
      >
        안내문 만들기
      </button>
    </div>
  );
}
