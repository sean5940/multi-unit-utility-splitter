"use client";

import { useEffect, type JSX } from "react";
import { track } from "../lib/analytics";
import type { Plan } from "../lib/plan";

// 가격 화면에 들어온 순간 pricing_view(source=page)를 한 번 보낸다.
// 동의 전·거절이면 track 이 버린다. 한도 창에서 넘어와도 주소로 바로 들어와도 같다
// plan 은 아직 쓰지 않는다. 고른 요금제 줄은 TASK-2 가 그린다
export function PricingView(_props: { plan: Plan | null }): JSX.Element | null {
  useEffect(() => {
    track({ name: "pricing_view", params: { source: "page" } });
  }, []);
  return null;
}
