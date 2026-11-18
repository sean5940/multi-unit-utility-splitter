import type { Metadata } from "next";
import { Suspense } from "react";
import { ConsentBanner } from "../../components/consent-banner";
import { PricingView } from "../../components/pricing-view";
import { PlanList } from "../../components/pricing/plan-list";
import {
  PricingBackLink,
  PricingBackLinkFallback,
} from "../../components/pricing/pricing-back-link";
import { BottomDock } from "../../components/settlement/bottom-dock";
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

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-content px-4 pt-6 pb-8">
      <Suspense fallback={<PricingBackLinkFallback />}>
        <PricingBackLink />
      </Suspense>
      <h1 className="mt-2 text-title font-bold">구독 안내</h1>
      <p
        data-ux-key={uxKeys.multiUnitUtilitySplitterI203ComingSoon}
        className="mt-2 text-body break-keep text-ink-muted"
      >
        구독은 출시 예정입니다. 지금은 결제하지 않습니다.
      </p>
      {/* 주소의 plan 은 브라우저에서만 읽힌다. 정적 HTML 에는 표지 없는 가격 줄이 먼저 남는다 */}
      <Suspense fallback={<PlanList selected={null} />}>
        <PricingView />
      </Suspense>
      {/* 동의를 정하지 않은 방문에만 하단 동의 띠가 뜬다. 어느 탭에서 정하든 닫힌다 */}
      <BottomDock>
        <ConsentBanner />
      </BottomDock>
    </main>
  );
}
