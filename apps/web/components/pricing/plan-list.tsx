import type { JSX } from "react";
import type { Plan } from "../../lib/plan";
import { uxKeys } from "../../lib/ux-keys";

const PLANS: { plan: Plan; label: string; price: string; key: string }[] = [
  {
    plan: "monthly",
    label: "월 구독",
    price: "월 4,900원",
    key: uxKeys.multiUnitUtilitySplitterI203PlanMonthly,
  },
  {
    plan: "yearly",
    label: "연 구독",
    price: "연 39,000원",
    key: uxKeys.multiUnitUtilitySplitterI203PlanYearly,
  },
];

const FEATURES = [
  "5호실 이상 계산",
  "월별 정산 이력",
  "퇴실 날짜로 나누는 일할 정산",
];

// 훅을 쓰지 않아 서버 HTML 에도 그대로 남는다. 주소의 plan 을 읽기 전에는 selected 가 null 이다
export function PlanList({ selected }: { selected: Plan | null }): JSX.Element {
  return (
    <section className="mt-6">
      <ul className="divide-y divide-divider border-t-2 border-ink">
        {PLANS.map((item) => {
          const isSelected = selected === item.plan;
          return (
            <li
              key={item.plan}
              aria-current={isSelected ? "true" : undefined}
              className={`flex flex-col gap-1 py-3 ${isSelected ? "font-bold" : ""}`}
            >
              <span className="flex items-center gap-2">
                <span className="text-label text-ink-muted">{item.label}</span>
                {isSelected && (
                  <span
                    data-ux-key={
                      uxKeys.multiUnitUtilitySplitterI203PlanSelected
                    }
                    className="rounded-full bg-selected px-2.5 py-0.5 text-meta font-medium text-on-selected"
                  >
                    고른 요금제
                  </span>
                )}
              </span>
              <span
                data-ux-key={item.key}
                className="text-amount font-bold tabular-nums"
              >
                {item.price}
              </span>
            </li>
          );
        })}
      </ul>
      <h2 className="mt-6 text-section font-bold">출시되면 열리는 것</h2>
      <ul className="mt-2 flex list-none flex-col gap-2 text-body break-keep">
        {FEATURES.map((feature) => (
          <li
            key={feature}
            className="flex gap-3 before:mt-2 before:size-1.5 before:shrink-0 before:bg-ink"
          >
            {feature}
          </li>
        ))}
      </ul>
    </section>
  );
}
