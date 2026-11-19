"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { trackHistoryDoorClick } from "../../lib/analytics";
import { buildNoticeText } from "../../lib/notice";
import { printNotices } from "../../lib/print";
import { splitBill } from "../../lib/split";
import { loadSettlement } from "../../lib/storage";
import { uxKeys } from "../../lib/ux-keys";
import { ActionBar } from "../action-bar";
import { HistoryDoor } from "../history-door";
import { NoticeCard } from "../notice-card";
import { PageShell } from "../page-shell";
import { SubscribeDialog } from "../subscribe-dialog";

function noopSubscribe(): () => void {
  return () => {};
}

// 서버 HTML 에는 머리줄·동의 띠·빈 본문만 두고 hydration 이 끝난 뒤에 브라우저 저장소의 정산을 읽는다
export function NoticeView() {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  return hydrated ? (
    <NoticeContent />
  ) : (
    <PageShell contentKey={uxKeys.epic2026111902Content}>{null}</PageShell>
  );
}

function NoticeContent() {
  // 입력 화면이 /notice 로 옮기기 직전에 저장한 정산을 한 번만 읽는다
  const [notice] = useState(() => {
    const input = loadSettlement();
    if (input === null) return null;
    const outcome = splitBill(input);
    return outcome.ok ? { input, result: outcome.result } : null;
  });
  // 이 방문에서 안내문을 처음 만든 순간(문자 복사 성공, PDF 인쇄)부터 이력 입구를 보인다. 저장하지 않는다
  const [historyDoorShown, setHistoryDoorShown] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const doorRef = useRef<HTMLButtonElement>(null);

  if (notice === null) {
    return (
      <PageShell contentKey={uxKeys.epic2026111902Content}>
        <h1
          data-ux-key={uxKeys.epic2026111902ScreenTitle}
          tabIndex={-1}
          className="text-title font-bold"
        >
          세입자 안내문
        </h1>
        <div className="mt-2 flex flex-col gap-6">
          <p
            data-ux-key={uxKeys.multiUnitUtilitySplitterI202NoticeEmpty}
            className="text-body break-keep text-ink"
          >
            아직 계산한 결과가 없습니다. 입력 화면에서 호실 금액을 먼저 계산해
            주세요.
          </p>
          <Link
            href="/"
            data-ux-key={uxKeys.multiUnitUtilitySplitterI202NoticeBack}
            className="flex h-13 w-full items-center justify-center rounded-control border border-on-action bg-action text-body font-bold text-on-action wide:w-70"
          >
            입력으로 돌아가기
          </Link>
        </div>
      </PageShell>
    );
  }

  const { input, result } = notice;
  return (
    <PageShell
      contentKey={uxKeys.epic2026111902Content}
      actionBar={
        <ActionBar uxKey={uxKeys.epic2026111902ActionBar}>
          {/* 폭 960 이상에서는 이력 입구와 「PDF 인쇄」 가 바 오른쪽에 한 줄로 선다 */}
          <div className="flex flex-col gap-2 py-2 wide:flex-row wide:items-center wide:justify-end">
            {historyDoorShown && (
              <div className="wide:flex-none">
                <HistoryDoor
                  placement="after_notice"
                  uxKey={uxKeys.multiUnitUtilitySplitterI602HistoryDoor}
                  buttonRef={doorRef}
                  onOpen={() => {
                    trackHistoryDoorClick("after_notice");
                    setHistoryOpen(true);
                  }}
                />
              </div>
            )}
            <button
              type="button"
              data-ux-key={uxKeys.multiUnitUtilitySplitterI202NoticePrint}
              onClick={() => {
                setHistoryDoorShown(true);
                printNotices(result.units.length);
              }}
              className="h-13 w-full rounded-control border border-on-action bg-action text-body font-bold text-on-action wide:w-70"
            >
              PDF 인쇄
            </button>
          </div>
        </ActionBar>
      }
    >
      <header className="print:hidden">
        <Link
          href="/"
          data-ux-key={uxKeys.multiUnitUtilitySplitterI202NoticeBack}
          className="inline-flex h-11 items-center text-body font-medium text-ink underline underline-offset-4"
        >
          입력으로 돌아가기
        </Link>
        <h1
          data-ux-key={uxKeys.epic2026111902ScreenTitle}
          tabIndex={-1}
          className="mt-2 text-title font-bold"
        >
          세입자 안내문
        </h1>
        <p className="mt-2 text-body break-keep text-ink-muted">
          호실마다 한 장씩 만들었습니다. 문자로 붙여 보내거나 PDF로 인쇄하세요.
        </p>
      </header>
      {/* grid 안에서는 카드마다 쪽을 나누는 규칙이 듣지 않아 인쇄 때 grid 를 푼다 */}
      <ul className="mt-6 grid gap-4 mid:grid-cols-2 wide:grid-cols-3 print:block">
        {result.units.map((_unit, index) => (
          <NoticeCard
            key={index}
            text={buildNoticeText(input, result, index)}
            unitCount={result.units.length}
            onGenerated={() => setHistoryDoorShown(true)}
          />
        ))}
      </ul>
      {historyOpen && (
        <SubscribeDialog
          variant={{ kind: "history", screen: "02" }}
          returnFocusRef={doorRef}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </PageShell>
  );
}
