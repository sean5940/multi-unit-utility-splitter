import type { Metadata } from "next";
import Link from "next/link";
import { PricingView } from "../../components/pricing-view";
import { SITE_NAME } from "../../lib/site";
import { uxKeys } from "../../lib/ux-keys";

// 가격 화면은 사이트맵에 있어 첫 화면과 다른 title·description 과 h1 하나가 있어야 한다
const TITLE = `구독 안내 - ${SITE_NAME}`;
const DESCRIPTION =
  "호실 공과금 정산기 구독은 출시 예정입니다. 월 4,900원·연 39,000원 구독으로 5호실 이상 계산, 월별 정산 이력, 퇴실 날짜로 나누는 일할 정산이 열립니다. 지금은 결제하지 않습니다.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // 페이지 openGraph 는 상위 값을 통째로 덮으므로 첫 화면과 같은 그림을 다시 적는다
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} 계량기 숫자창`,
      },
    ],
  },
};

const PLANS = [
  {
    label: "월 구독",
    price: "월 4,900원",
    key: uxKeys.multiUnitUtilitySplitter03PlanMonthly,
  },
  {
    label: "연 구독",
    price: "연 39,000원",
    key: uxKeys.multiUnitUtilitySplitter03PlanYearly,
  },
];

const FEATURES = [
  "5호실 이상 계산",
  "월별 정산 이력",
  "퇴실 날짜로 나누는 일할 정산",
];

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-content px-4 pt-6 pb-8">
      <PricingView plan={null} />
      <Link
        href="/"
        data-ux-key={uxKeys.multiUnitUtilitySplitter03PricingBack}
        className="inline-flex h-11 items-center text-body font-medium text-ink underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-action"
      >
        계산으로 돌아가기
      </Link>
      <h1 className="mt-2 text-title font-bold">구독 안내</h1>
      <p
        data-ux-key={uxKeys.multiUnitUtilitySplitter03ComingSoon}
        className="mt-2 text-body break-keep text-ink-muted"
      >
        구독은 출시 예정입니다. 지금은 결제하지 않습니다.
      </p>
      <section className="mt-6 rounded-surface bg-raised p-4">
        <ul className="divide-y divide-divider">
          {PLANS.map((item) => (
            <li key={item.label} className="flex flex-col py-3">
              <span className="text-label text-ink-muted">{item.label}</span>
              <span
                data-ux-key={item.key}
                className="text-amount font-bold tabular-nums"
              >
                {item.price}
              </span>
            </li>
          ))}
        </ul>
        <h2 className="mt-4 text-section font-bold">출시되면 열리는 것</h2>
        <ul className="mt-2 list-disc pl-5 text-body break-keep">
          {FEATURES.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
