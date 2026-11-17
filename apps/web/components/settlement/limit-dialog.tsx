"use client";

import Link from "next/link";
import { useId, type RefObject } from "react";
import { track } from "../../lib/analytics";
import { uxKeys } from "../../lib/ux-keys";

const PLANS = [
  {
    plan: "monthly",
    label: "월 구독",
    price: "월 4,900원",
    start: "월 구독 시작",
    priceKey: uxKeys.multiUnitUtilitySplitterI201LimitPriceMonthly,
    startKey: uxKeys.multiUnitUtilitySplitterI201LimitStartMonthly,
  },
  {
    plan: "yearly",
    label: "연 구독",
    price: "연 39,000원",
    start: "연 구독 시작",
    priceKey: uxKeys.multiUnitUtilitySplitterI201LimitPriceYearly,
    startKey: uxKeys.multiUnitUtilitySplitterI201LimitStartYearly,
  },
] as const;

// 네이티브 <dialog> 를 showModal() 로 연다. ESC·포커스 가두기·배경 비활성은 브라우저 기본이다.
// 닫기 버튼·ESC·바깥 누르기는 모두 close 이벤트로 모여 onClose 한 곳에서 처리한다
export function LimitDialog({
  dialogRef,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onClose: () => void;
}) {
  const titleId = useId();
  return (
    <dialog
      ref={dialogRef}
      data-ux-key={uxKeys.multiUnitUtilitySplitterI201LimitDialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // 안쪽 래퍼가 창 전체를 채우므로 창 자체가 눌렸다면 바깥(가림막)을 누른 것이다
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="mx-auto mt-auto mb-0 w-full max-w-content rounded-t-surface bg-raised p-0 text-ink shadow-overlay backdrop:bg-ink/55"
    >
      <div className="flex flex-col gap-4 px-4 pt-5 pb-6">
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-section font-bold">
            5번째 호실부터는 구독으로 계산합니다
          </h2>
          <button
            type="button"
            data-ux-key={uxKeys.multiUnitUtilitySplitterI201LimitClose}
            onClick={() => dialogRef.current?.close()}
            className="h-11 shrink-0 rounded-control border border-hairline bg-raised px-4 text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action"
          >
            닫기
          </button>
        </div>
        <p className="text-body text-ink-muted">
          무료로는 4호실까지 계산할 수 있습니다. 구독은 출시 예정이고, 지금은
          결제하지 않습니다.
        </p>
        <ul className="divide-y divide-divider">
          {PLANS.map((item) => (
            <li
              key={item.plan}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="flex flex-col">
                <span className="text-label text-ink-muted">{item.label}</span>
                <span
                  data-ux-key={item.priceKey}
                  className="text-amount font-bold tabular-nums"
                >
                  {item.price}
                </span>
              </div>
              <Link
                href={`/pricing?plan=${item.plan}`}
                data-ux-key={item.startKey}
                onClick={() =>
                  track({
                    name: "subscribe_intent_click",
                    params: { plan: item.plan },
                  })
                }
                className="flex h-11 shrink-0 items-center rounded-control border border-action bg-raised px-4 text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action"
              >
                {item.start}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
