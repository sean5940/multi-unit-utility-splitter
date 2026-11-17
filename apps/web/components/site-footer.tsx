const linkClass =
  "inline-flex min-h-11 items-center rounded-control text-label text-ink-muted underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-action";

// 모든 화면 바닥에 두는 법적 고지 링크다. 두 페이지는 S6 가 만든다.
// 아직 없는 페이지라 next/link 대신 <a> 를 써서 미리 불러오기 요청이 404 로 콘솔에 찍히지 않게 한다
export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-content px-4 pb-8 print:hidden">
      <nav aria-label="사이트 정보" className="flex gap-4">
        <a href="/privacy" className={linkClass}>
          개인정보처리방침
        </a>
        <a href="/operator" className={linkClass}>
          운영자 정보
        </a>
      </nav>
    </footer>
  );
}
