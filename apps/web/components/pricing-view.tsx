"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, type JSX } from "react";
import { track } from "../lib/analytics";
import { parsePlan } from "../lib/plan";
import { PlanList } from "./pricing/plan-list";
import { PreregForm } from "./pricing/prereg-form";

// 가격 화면에 들어온 순간 pricing_view(source=page)를 한 번 보낸다.
// 동의 전·거절이면 track 이 버린다. 한도 창에서 넘어와도 주소로 바로 들어와도 같다.
// useSearchParams 를 읽으므로 페이지의 Suspense 경계 안에서만 그린다
export function PricingView(): JSX.Element {
  const plan = parsePlan(useSearchParams().get("plan"));

  useEffect(() => {
    track({ name: "pricing_view", params: { source: "page" } });
  }, []);

  return (
    <>
      <PlanList selected={plan} />
      <PreregForm plan={plan} />
    </>
  );
}
