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
    <div className="flex items-center gap-4 px-4 py-3">
      <div className="flex shrink-0 flex-col" aria-live="polite">
        <span className="text-meta text-ink-muted">합계</span>
        {total === null ? (
          <span className="text-body text-ink-muted">계산 전</span>
        ) : (
          <span className="text-amount font-bold tabular-nums">
            {formatWon(total)}
          </span>
        )}
      </div>
      <button
        type="button"
        data-ux-key={uxKeys.multiUnitUtilitySplitter01NoticeOpen}
        disabled={total === null}
        onClick={onOpenNotice}
        className="h-13 flex-1 rounded-control bg-action text-body font-bold text-on-action outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-raised disabled:bg-divider disabled:text-ink-muted"
      >
        안내문 만들기
      </button>
    </div>
  );
}
