"use client";

import Link from "next/link";
import { track } from "../lib/analytics";
import { markMoveoutReferral } from "../lib/moveout-analytics";
import { uxKeys } from "../lib/ux-keys";

// 정산 입력 화면으로 가는 링크. 누른 시각을 표지로 남겨 그쪽 첫 정산 시작을 퇴실 페이지에서 온 것으로 센다
export function MoveoutMainLink() {
  return (
    <Link
      href="/"
      data-ux-key={uxKeys.multiUnitUtilitySplitterI301MainLink}
      onClick={() => {
        track({ name: "moveout_to_main_click", params: {} });
        markMoveoutReferral();
      }}
      className="inline-flex min-h-11 items-center rounded-control font-medium text-ink underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-action"
    >
      매달 호실 정산하기
    </Link>
  );
}
