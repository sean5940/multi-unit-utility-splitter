"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

// 같은 사이트 화면에서 전체 로드로 넘어왔으면 기록을 하나 더 쌓지 않고 그 화면으로 돌아간다.
// 주소로 바로 들어왔으면 사이트 밖으로 나가지 않게 링크대로 입력 화면을 연다
export function BackLink({
  uxKey,
  className,
  children,
}: {
  uxKey: string;
  className: string;
  children: ReactNode;
}) {
  const router = useRouter();

  function goBack(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const fromSameSite =
      document.referrer !== "" &&
      new URL(document.referrer).origin === window.location.origin;
    if (fromSameSite && window.history.length > 1) {
      event.preventDefault();
      router.back();
    }
  }

  return (
    <Link href="/" data-ux-key={uxKey} onClick={goBack} className={className}>
      {children}
    </Link>
  );
}
