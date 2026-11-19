import Link from "next/link";
import type { JSX } from "react";
import { SERVICE_NAME } from "../lib/site";
import { uxKeys } from "../lib/ux-keys";

// 세 화면과 퇴실 페이지 맨 위 머리줄. 서비스 이름을 누르면 정산 입력 화면으로 간다.
// 고정하지 않고 스크롤과 함께 올라간다
export function SiteHeader(): JSX.Element {
  return (
    <header data-site-header className="border-b border-divider">
      <div className="content-frame flex h-12 items-center wide:h-14">
        <Link
          href="/"
          data-ux-key={uxKeys.epic2026111901SiteName}
          className="inline-flex min-h-11 items-center gap-2 text-label font-bold text-ink"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="8" />
            <path d="M10 10 13.5 6.5" />
          </svg>
          {SERVICE_NAME}
        </Link>
      </div>
    </header>
  );
}
