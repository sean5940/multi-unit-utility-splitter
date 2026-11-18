"use client";

import Link from "next/link";
import { useEffect, useId, useRef, type RefObject } from "react";
import { track } from "../lib/analytics";
import { uxKeys } from "../lib/ux-keys";

export type SubscribeVariant =
  | { kind: "limit" }
  | { kind: "history"; screen: "01" | "02" }
  | { kind: "midmonth" };

export const HISTORY_DIALOG_TITLE = "월별 정산 이력은 구독 기능입니다";
export const HISTORY_DIALOG_DESC =
  "지난 달들의 정산 입력과 호실 금액을 다시 꺼내 볼 수 있습니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.";
export const MIDMONTH_DIALOG_TITLE =
  "달 중간 입주·퇴실 날짜 반영은 구독 기능입니다";
export const MIDMONTH_DIALOG_DESC =
  "달 중간에 들어오거나 나간 호실의 몫을 거주 일수로 나눠 이 정산표에 반영합니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.";

const HISTORY_KEYS = {
  "01": {
    title: uxKeys.multiUnitUtilitySplitterI601HistoryTitle,
    desc: uxKeys.multiUnitUtilitySplitterI601HistoryDesc,
  },
  "02": {
    title: uxKeys.multiUnitUtilitySplitterI602HistoryTitle,
    desc: uxKeys.multiUnitUtilitySplitterI602HistoryDesc,
  },
} as const;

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

// 무료 한도 창과 이력 안내 창, 달 중간 안내 창이 함께 쓰는 구독 안내 창이다. 세 변형은 머리 두 줄만 다르다.
// 부모는 열 때만 이 창을 그리고, 그린 직후 네이티브 <dialog> 를 showModal() 로 연다.
// 닫기 버튼·ESC·바깥 누르기는 모두 close 이벤트로 모이고, 거기서 부모가 창을 지운 뒤 포커스를 돌려준다
export function SubscribeDialog({
  variant,
  returnFocusRef,
  onClose,
}: {
  variant: SubscribeVariant;
  returnFocusRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  // 한도 창은 머리 문구에 Key 와 설명 연결이 없어 null 로 둔다
  const head =
    variant.kind === "history"
      ? {
          ...HISTORY_KEYS[variant.screen],
          titleText: HISTORY_DIALOG_TITLE,
          descText: HISTORY_DIALOG_DESC,
        }
      : variant.kind === "midmonth"
        ? {
            title: uxKeys.multiUnitUtilitySplitterI701MidmonthTitle,
            desc: uxKeys.multiUnitUtilitySplitterI701MidmonthDesc,
            titleText: MIDMONTH_DIALOG_TITLE,
            descText: MIDMONTH_DIALOG_DESC,
          }
        : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // 개발 모드에서 effect 가 두 번 돌아도 이미 열린 창은 다시 열지 않는다.
    // 정리 함수에서 close() 를 부르지 않는다. 부르면 close 이벤트로 부모가 창을 지워 버린다
    if (!dialog.open) dialog.showModal();
    // 브라우저 기본 Tab 은 모달 밖(문서 끝)으로 빠질 수 있어 창 안의 버튼·링크 사이에서만 돌게 한다
    const trapTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = dialog.querySelectorAll<HTMLElement>("button, a[href]");
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      let target: HTMLElement | null = null;
      if (!dialog.contains(active)) target = first;
      else if (!event.shiftKey && active === last) target = first;
      else if (event.shiftKey && active === first) target = last;
      if (!target) return;
      event.preventDefault();
      target.focus();
    };
    document.addEventListener("keydown", trapTab, true);
    return () => document.removeEventListener("keydown", trapTab, true);
  }, []);

  function handleClose() {
    onClose();
    returnFocusRef.current?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      data-ux-key={uxKeys.multiUnitUtilitySplitterI201LimitDialog}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={head ? descId : undefined}
      onClose={handleClose}
      onClick={(event) => {
        // 안쪽 래퍼가 창 전체를 채우므로 창 자체가 눌렸다면 바깥(가림막)을 누른 것이다
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="mx-auto mt-auto mb-0 w-full max-w-content rounded-t-surface bg-raised p-0 text-ink shadow-overlay backdrop:bg-ink/55"
    >
      <div className="flex flex-col gap-4 px-4 pt-5 pb-6">
        <div className="flex items-start justify-between gap-3">
          <h2
            id={titleId}
            data-ux-key={head?.title}
            className="text-section font-bold"
          >
            {head ? head.titleText : "5번째 호실부터는 구독으로 계산합니다"}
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
        {head ? (
          <p
            id={descId}
            data-ux-key={head.desc}
            className="text-body text-ink-muted"
          >
            {head.descText}
          </p>
        ) : (
          <p className="text-body text-ink-muted">
            무료로는 4호실까지 계산할 수 있습니다. 구독은 출시 예정이고, 지금은
            결제하지 않습니다.
          </p>
        )}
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
