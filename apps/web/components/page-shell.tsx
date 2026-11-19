import type { JSX, ReactNode } from "react";
import { ConsentBanner } from "./consent-banner";
import { SiteHeader } from "./site-header";

export interface PageShellProps {
  // <main> 의 data-ux-key. 퇴실 페이지는 주지 않는다
  contentKey?: string;
  // ConsentBanner 의 dataNote 로 넘긴다. 없으면 2차 문구
  consentNote?: string;
  // <ActionBar> 요소. 없으면 하단 바를 그리지 않는다
  actionBar?: ReactNode;
  // <main> 안. 화면 제목(h1, tabIndex -1)부터
  children: ReactNode;
}

// 머리줄 → 동의 띠 → 본문 → 하단 바 순서로 그린다. 감싸는 요소를 두지 않아
// 동의 띠의 sticky 가 body 기준으로 붙는다
export function PageShell({
  contentKey,
  consentNote,
  actionBar,
  children,
}: PageShellProps): JSX.Element {
  return (
    <>
      <SiteHeader />
      <ConsentBanner dataNote={consentNote} />
      <main data-ux-key={contentKey} className="content-frame pt-6 pb-8">
        {children}
      </main>
      {actionBar}
    </>
  );
}
