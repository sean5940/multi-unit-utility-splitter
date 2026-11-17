"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type MouseEvent } from "react";
import { buildNoticeText, recordNoticeGenerate } from "../../lib/notice";
import { splitBill } from "../../lib/split";
import { loadSettlement } from "../../lib/storage";
import { uxKeys } from "../../lib/ux-keys";
import { BottomDock } from "../settlement/bottom-dock";
import { NoticeCard } from "./notice-card";

function noopSubscribe(): () => void {
  return () => {};
}

const secondaryLinkClass =
  "inline-flex h-11 items-center rounded-control border border-hairline bg-raised px-4 text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action";
const primaryLinkClass =
  "flex h-13 w-full items-center justify-center rounded-control bg-action text-body font-bold text-on-action outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

// 같은 사이트 화면에서 넘어왔으면 기록을 하나 더 쌓지 않고 그 화면으로 돌아간다.
// 주소로 바로 들어왔으면 사이트 밖으로 나가지 않게 링크대로 입력 화면을 연다
function BackLink({ primary }: { primary: boolean }) {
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
    <Link
      href="/"
      data-ux-key={uxKeys.multiUnitUtilitySplitter02NoticeBack}
      onClick={goBack}
      className={primary ? primaryLinkClass : secondaryLinkClass}
    >
      입력으로 돌아가기
    </Link>
  );
}

function NoticeHeader() {
  return (
    <header className="print:hidden">
      <BackLink primary={false} />
      <h1 className="mt-4 text-title font-bold">세입자 안내문</h1>
      <p className="mt-2 text-body break-keep text-ink-muted">
        호실마다 한 장씩 만들었습니다. 문자로 붙여 보내거나 PDF로 인쇄하세요.
      </p>
    </header>
  );
}

// 저장된 정산이 없거나 지금 규칙으로 계산이 안 되면 null 이다
function loadNotices(): string[] | null {
  const input = loadSettlement();
  if (!input) return null;
  const outcome = splitBill(input);
  if (!outcome.ok) return null;
  return outcome.result.units.map((_, index) =>
    buildNoticeText(input, outcome.result, index),
  );
}

function NoticeBody() {
  const [notices] = useState(loadNotices);

  if (!notices) {
    return (
      <>
        <h1 className="text-title font-bold">세입자 안내문</h1>
        <p
          data-ux-key={uxKeys.multiUnitUtilitySplitter02NoticeEmpty}
          className="mt-6 text-body break-keep text-ink"
        >
          아직 계산한 결과가 없습니다. 입력 화면에서 호실 금액을 먼저 계산해
          주세요.
        </p>
        <div className="mt-6">
          <BackLink primary />
        </div>
      </>
    );
  }

  const units = notices.length;

  // 인쇄 창을 열기 직전에 기록한다. window.print 는 누르는 시점의 것을 부른다
  function printNotices() {
    recordNoticeGenerate("pdf", units);
    window.print();
  }

  return (
    <>
      <NoticeHeader />
      <ol className="mt-6 flex flex-col gap-4 print:mt-0 print:block">
        {notices.map((text, index) => (
          <li
            key={index}
            className="break-inside-avoid print:break-after-page print:last:break-after-auto"
          >
            <NoticeCard
              text={text}
              onCopied={() => recordNoticeGenerate("sms", units)}
            />
          </li>
        ))}
      </ol>
      <BottomDock>
        <div className="px-4 py-3">
          <button
            type="button"
            data-ux-key={uxKeys.multiUnitUtilitySplitter02NoticePrint}
            onClick={printNotices}
            className="h-13 w-full rounded-control bg-action text-body font-bold text-on-action outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-raised"
          >
            PDF 인쇄
          </button>
        </div>
      </BottomDock>
    </>
  );
}

// 서버 HTML 에는 머리만 그린다. hydration 이 끝나면 본문을 새로 만들고
// 그때 본문의 지연 초기값이 브라우저 저장소의 정산을 읽는다
export function NoticeScreen() {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  return hydrated ? <NoticeBody /> : <NoticeHeader />;
}
