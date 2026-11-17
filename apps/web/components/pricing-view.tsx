"use client";

import { useEffect } from "react";
import { track } from "../lib/analytics";

// 가격 화면에 들어온 순간 pricing_view(source=page)를 한 번 보낸다.
// 동의 전·거절이면 track 이 버린다. 한도 창에서 넘어와도 주소로 바로 들어와도 같다
export function PricingView(): null {
  useEffect(() => {
    track({ name: "pricing_view", params: { source: "page" } });
  }, []);
  return null;
}
