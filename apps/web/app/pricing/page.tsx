import type { Metadata } from "next";
import { PricingScreen } from "../../components/pricing/pricing-screen";
import { SITE_NAME } from "../../lib/site";

export const metadata: Metadata = {
  title: `구독 안내 - ${SITE_NAME}`,
  description:
    "출시 예정인 월 4,900원·연 39,000원 구독으로 열리는 5호실 이상 계산과 월별 정산 이력, 퇴실 날짜로 나누는 일할 정산을 보고 출시 알림을 이메일로 신청합니다.",
};

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-content px-4 pt-6 pb-8">
      <PricingScreen />
    </main>
  );
}
