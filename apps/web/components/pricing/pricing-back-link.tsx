"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { JSX } from "react";
import { MOVEOUT_PATH } from "../../lib/moveout-notice";
import { parsePricingSource } from "../../lib/plan";
import { uxKeys } from "../../lib/ux-keys";

// 실제 링크와 Suspense fallback 이 같은 모양·Key 로 그려지도록 한 곳에서 그린다
function BackLink({ href }: { href: string }): JSX.Element {
  return (
    <Link
      href={href}
      data-ux-key={uxKeys.multiUnitUtilitySplitterI203PricingBack}
      className="inline-flex h-11 items-center text-body font-medium text-ink underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-action"
    >
      계산으로 돌아가기
    </Link>
  );
}

// 퇴실 페이지에서 들어왔으면(source=moveout) 퇴실 페이지로, 아니면 정산 입력 화면으로 돌아간다.
// useSearchParams 를 읽으므로 페이지의 Suspense 경계 안에서만 그린다
export function PricingBackLink(): JSX.Element {
  const source = parsePricingSource(useSearchParams().get("source"));
  return <BackLink href={source === "moveout" ? MOVEOUT_PATH : "/"} />;
}

// 정적 HTML 과 hydration 전에는 주소를 못 읽으므로 정산 입력 화면으로 가는 링크를 둔다
export function PricingBackLinkFallback(): JSX.Element {
  return <BackLink href="/" />;
}
