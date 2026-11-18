"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { trackHistoryDoorClick } from "../../lib/analytics";
import { buildNoticeText } from "../../lib/notice";
import { printNotices } from "../../lib/print";
import { splitBill } from "../../lib/split";
import { loadSettlement } from "../../lib/storage";
import { uxKeys } from "../../lib/ux-keys";
import { HistoryDoor } from "../history-door";
import { NoticeCard } from "../notice-card";
import { BottomDock } from "../settlement/bottom-dock";
import { SubscribeDialog } from "../subscribe-dialog";

function noopSubscribe(): () => void {
  return () => {};
}

// 서버 HTML 은 비워 두고 hydration 이 끝난 뒤에 브라우저 저장소의 정산을 읽는다
export function NoticeView() {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  return hydrated ? <NoticeContent /> : null;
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
      <div className="flex flex-col gap-6">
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
          className="flex h-13 w-full items-center justify-center rounded-control bg-action text-body font-bold text-on-action outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          입력으로 돌아가기
        </Link>
      </div>
    );
  }

  const { input, result } = notice;
  return (
    <>
      <header className="print:hidden">
        <Link
          href="/"
          data-ux-key={uxKeys.multiUnitUtilitySplitterI202NoticeBack}
          className="inline-flex h-11 items-center text-body font-medium text-ink underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-action"
        >
          입력으로 돌아가기
        </Link>
        <h1 className="mt-2 text-title font-bold">세입자 안내문</h1>
        <p className="mt-2 text-body break-keep text-ink-muted">
          호실마다 한 장씩 만들었습니다. 문자로 붙여 보내거나 PDF로 인쇄하세요.
        </p>
      </header>
      <ul className="mt-6 space-y-4">
        {result.units.map((_unit, index) => (
          <NoticeCard
            key={index}
            text={buildNoticeText(input, result, index)}
            unitCount={result.units.length}
            onGenerated={() => setHistoryDoorShown(true)}
          />
        ))}
      </ul>
      <div className="print:hidden">
        <BottomDock>
          {historyDoorShown && (
            <div className="px-4 pt-3">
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
          <div className="px-4 py-3">
            <button
              type="button"
              data-ux-key={uxKeys.multiUnitUtilitySplitterI202NoticePrint}
              onClick={() => {
                setHistoryDoorShown(true);
                printNotices(result.units.length);
              }}
              className="h-13 w-full rounded-control bg-action text-body font-bold text-on-action outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-raised"
            >
              PDF 인쇄
            </button>
          </div>
        </BottomDock>
      </div>
      {historyOpen && (
        <SubscribeDialog
          variant={{ kind: "history", screen: "02" }}
          returnFocusRef={doorRef}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </>
  );
}
