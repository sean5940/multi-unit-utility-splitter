"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, type JSX } from "react";
import { hasNextMonthStarted, track } from "../lib/analytics";
import { hasRecentMoveoutCalc } from "../lib/moveout-analytics";
import { parsePlan, parsePricingSource } from "../lib/plan";
import { PlanList } from "./pricing/plan-list";
import { PreregForm } from "./pricing/prereg-form";

// 가격 화면에 들어온 순간 이벤트를 한 번 보낸다. 주소에 source=moveout 이 있으면
// pricing_view(source=moveout)와 moveout_pricing_view 를, 없으면 pricing_view(source=page)만 보낸다.
// 이 브라우저에서 다음 달 정산을 시작한 적이 있으면 pricing_view 바로 뒤에
// next_month_pricing_view 를 같은 source 로 한 번 더 보낸다.
// 동의 전·거절이면 track 이 버린다. 한도 창에서 넘어와도 주소로 바로 들어와도 같다.
// useSearchParams 를 읽으므로 페이지의 Suspense 경계 안에서만 그린다
export function PricingView(): JSX.Element {
  const params = useSearchParams();
  const plan = parsePlan(params.get("plan"));
  const source = parsePricingSource(params.get("source"));

  useEffect(() => {
    const viewSource = source === "moveout" ? "moveout" : "page";
    track({ name: "pricing_view", params: { source: viewSource } });
    if (hasNextMonthStarted()) {
      track({
        name: "next_month_pricing_view",
        params: { source: viewSource },
      });
    }
    if (source === "moveout") {
      track({ name: "moveout_pricing_view", params: {} });
      if (hasRecentMoveoutCalc()) {
        track({ name: "moveout_calc_pricing_view", params: {} });
      }
    }
  }, [source]);

  return (
    <>
      <PlanList selected={plan} />
      <PreregForm plan={plan} source={source} />
    </>
  );
}

// 가격 화면 노출 묶음. 본문은 TASK-2 가 채운다
export function sendPricingPageView(
  _source: "page" | "moveout",
  _now?: Date,
): void {}
