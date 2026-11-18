"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, type JSX } from "react";
import {
  getConsent,
  hasNextMonthStarted,
  onConsentChange,
  track,
} from "../lib/analytics";
import { hasRecentMoveoutCalc } from "../lib/moveout-analytics";
import { parsePlan, parsePricingSource } from "../lib/plan";
import { PlanList } from "./pricing/plan-list";
import { PreregForm } from "./pricing/prereg-form";

// 가격 화면에 들어온 방문의 노출을 한 번 보낸다. 묶음은 sendPricingPageView 가 맡는다.
// 동의한 방문이면 마운트 때 보낸다. 동의를 정하지 않고 연 화면은 같은 브라우저의 다른 탭에서
// 동의한 순간 그 방문의 source 로 한 번 따라잡는다. 같은 탭 띠에서 동의했거나 거절이면 보내지 않는다.
// 새로 고치기 전까지 다시 보내지 않는다.
// useSearchParams 를 읽으므로 페이지의 Suspense 경계 안에서만 그린다
export function PricingView(): JSX.Element {
  const params = useSearchParams();
  const plan = parsePlan(params.get("plan"));
  const source = parsePricingSource(params.get("source"));
  const viewSource = source === "moveout" ? "moveout" : "page";
  // 개발 모드 이중 effect 와 다른 탭 따라잡기가 같은 방문에서 두 번 보내지 않게 막는다
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current || getConsent() !== "granted") return;
    sentRef.current = true;
    sendPricingPageView(viewSource);
  }, [viewSource]);

  useEffect(
    () =>
      onConsentChange((consent, origin) => {
        if (consent !== "granted" || origin !== "other_tab") return;
        if (sentRef.current) return;
        sentRef.current = true;
        sendPricingPageView(viewSource);
      }),
    [viewSource],
  );

  return (
    <>
      <PlanList selected={plan} />
      <PreregForm plan={plan} source={source} />
    </>
  );
}

// 가격 화면 노출 묶음. pricing_view{source} 를 보내고, 이 브라우저에서 다음 달 정산을 시작한 적이 있으면
// 바로 뒤에 next_month_pricing_view 를 같은 source 로 보낸다. source 가 moveout 이면
// moveout_pricing_view 와, 최근 퇴실 계산이 있으면 moveout_calc_pricing_view 를 더한다.
// 동의 전·거절이면 track 이 버린다
export function sendPricingPageView(
  source: "page" | "moveout",
  now: Date = new Date(),
): void {
  track({ name: "pricing_view", params: { source } });
  if (hasNextMonthStarted()) {
    track({ name: "next_month_pricing_view", params: { source } });
  }
  if (source === "moveout") {
    track({ name: "moveout_pricing_view", params: {} });
    if (hasRecentMoveoutCalc(now)) {
      track({ name: "moveout_calc_pricing_view", params: {} });
    }
  }
}
