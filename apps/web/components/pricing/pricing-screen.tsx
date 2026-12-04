"use client";

import { useEffect, useSyncExternalStore } from "react";
import { track } from "../../lib/analytics";
import { uxKeys } from "../../lib/ux-keys";
import { BackLink } from "../back-link";
import { PreregForm } from "./prereg-form";

const PLANS = [
  {
    label: "월 구독",
    price: "월 4,900원",
    uxKey: uxKeys.multiUnitUtilitySplitter03PlanMonthly,
  },
  {
    label: "연 구독",
    price: "연 39,000원",
    uxKey: uxKeys.multiUnitUtilitySplitter03PlanYearly,
  },
];

const FEATURES = [
  "5호실 이상 계산",
  "월별 정산 이력",
  "퇴실 날짜로 나누는 일할 정산",
];

function noopSubscribe(): () => void {
  return () => {};
}

// 한도 창이 붙여 보낸 ?plan= 을 읽는다. useSearchParams 는 정적 내보내기에서
// Suspense 경계 밖 내용을 정적 HTML 에서 빼므로 주소 문자열을 직접 읽는다.
// 서버 HTML 에서는 빈 문자열이라 hydration 뒤 한 번 다시 그린다
function usePlan(): "monthly" | "yearly" | null {
  const search = useSyncExternalStore(
    noopSubscribe,
    () => window.location.search,
    () => "",
  );
  const plan = new URLSearchParams(search).get("plan");
  return plan === "monthly" || plan === "yearly" ? plan : null;
}

export function PricingScreen() {
  const plan = usePlan();

  // 화면을 열 때 pricing_view(page)를 한 번 보낸다. pricing_view(dialog)는 limit-dialog.tsx 에서 보낸다
  useEffect(() => {
    track({ name: "pricing_view", params: { source: "page" } });
  }, []);

  return (
    <>
      <header>
        <BackLink
          uxKey={uxKeys.multiUnitUtilitySplitter03PricingBack}
          className="inline-flex h-11 items-center rounded-control border border-hairline bg-raised px-4 text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action"
        >
          계산으로 돌아가기
        </BackLink>
        <h1 className="mt-4 text-title font-bold">구독 안내</h1>
        <p
          data-ux-key={uxKeys.multiUnitUtilitySplitter03ComingSoon}
          className="mt-2 text-body break-keep text-ink-muted"
        >
          구독은 출시 예정입니다. 지금은 결제하지 않습니다.
        </p>
      </header>

      <section className="mt-6 rounded-surface bg-raised p-4">
        <dl className="divide-y divide-divider">
          {PLANS.map((plan) => (
            <div
              key={plan.label}
              className="flex items-baseline justify-between gap-3 py-3 first:pt-0"
            >
              <dt className="text-label text-ink-muted">{plan.label}</dt>
              <dd
                data-ux-key={plan.uxKey}
                className="text-amount font-bold tabular-nums"
              >
                {plan.price}
              </dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-6 text-section font-bold">출시되면 열리는 것</h2>
        <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-body break-keep">
          {FEATURES.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </section>
      <PreregForm plan={plan} />
    </>
  );
}
