"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type JSX,
} from "react";
import {
  downloadSettlement,
  isEmptyInput,
  isSettlementMonthMissing,
  readSettlementFile,
} from "../lib/settlement-file";
import type { SettlementInput } from "../lib/split";
import { uxKeys } from "../lib/ux-keys";
import { errorBorderClass } from "./settlement/unit-row";

export interface SettlementFileBarProps {
  input: SettlementInput;
  // 검사를 통과한 파일만 부른다
  onImport: (input: SettlementInput) => void;
  // 정산 월이 YYYY-MM 이 아닌 채 내보내기를 누르면 파일 대신 이것을 부른다
  onExportBlocked?: (reason: "month_missing") => void;
  // 내보내기 버튼이 가리킬 막힘 문장 id
  exportDescribedBy?: string;
}

// 완료 문구를 보여 두는 시간
const IMPORT_DONE_VISIBLE_MS = 5000;

const IMPORT_ERROR =
  "불러오지 못했습니다. 이 정산기에서 내보낸 정산 파일(.json)을 골라 주세요.";

// 폭 960 이상에서는 화면 제목 줄 오른쪽에 글 폭만큼만 차지한다
const buttonClass =
  "h-11 min-w-0 flex-1 rounded-control bg-raised px-3 text-body font-medium text-ink wide:flex-none wide:px-4";
const buttonBorderClass = "border border-hairline";

type Notice = { kind: "done" | "error"; id: number };

export function SettlementFileBar({
  input,
  onImport,
  onExportBlocked,
  exportDescribedBy,
}: SettlementFileBarProps): JSX.Element {
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  // 마지막으로 고른 파일 번호. 앞서 고른 파일을 늦게 다 읽어도 그 결과를 버린다
  const seqRef = useRef(0);
  const [notice, setNotice] = useState<Notice | null>(null);
  const showError = notice?.kind === "error";

  useEffect(() => {
    if (notice?.kind !== "done") return;
    const timer = setTimeout(() => setNotice(null), IMPORT_DONE_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    // 값을 비우기 전에 파일을 받아 둔다. 비워야 같은 파일을 다시 골라도 change 가 난다
    const file = event.target.files?.[0];
    event.target.value = "";
    setNotice(null);
    if (!file) return;
    const seq = ++seqRef.current;
    const result = await readSettlementFile(file);
    if (seq !== seqRef.current) return;
    if (result.ok) {
      onImport(result.input);
      setNotice({ kind: "done", id: seq });
    } else {
      setNotice({ kind: "error", id: seq });
    }
  }

  return (
    <div>
      <div className="mt-3 flex gap-2 wide:mt-0">
        <button
          type="button"
          data-ux-key={uxKeys.multiUnitUtilitySplitterI201FileExport}
          disabled={isEmptyInput(input)}
          aria-describedby={exportDescribedBy}
          onClick={() => {
            if (isSettlementMonthMissing(input)) {
              onExportBlocked?.("month_missing");
              return;
            }
            downloadSettlement(input);
          }}
          className={`${buttonClass} ${buttonBorderClass} disabled:bg-divider disabled:text-ink-muted`}
        >
          파일로 내보내기
        </button>
        <button
          type="button"
          data-ux-key={uxKeys.multiUnitUtilitySplitterI201FileImport}
          aria-describedby={showError ? errorId : undefined}
          // 파일 고르기 창은 클릭 핸들러 안에서 바로 열어야 브라우저가 막지 않는다
          onClick={() => inputRef.current?.click()}
          className={`${buttonClass} ${
            showError ? errorBorderClass : buttonBorderClass
          }`}
        >
          파일 불러오기
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          tabIndex={-1}
          onChange={handleChange}
        />
      </div>
      {/* 완료 문구가 처음 끼워질 때도 스크린 리더가 읽도록 늘 있는 알림 자리 안에 둔다 */}
      <div aria-live="polite">
        {notice?.kind === "done" && (
          <p className="mt-2 flex gap-1.5 text-label text-ink">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="mt-px size-5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="10" cy="10" r="7.25" />
              <path d="M6.75 10.25l2.25 2.25 4.25-4.5" />
            </svg>
            <span
              role="status"
              data-ux-key={uxKeys.multiUnitUtilitySplitterI201ImportDone}
            >
              정산 파일을 불러왔습니다.
            </span>
          </p>
        )}
      </div>
      {showError && (
        <p id={errorId} className="mt-2 flex gap-1.5 text-label text-error">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="mt-px size-5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
          >
            <circle cx="10" cy="10" r="7.25" />
            <path d="M10 6.25v4.5M10 13.75v.01" />
          </svg>
          <span
            role="alert"
            data-ux-key={uxKeys.multiUnitUtilitySplitterI201ImportError}
          >
            {IMPORT_ERROR}
          </span>
        </p>
      )}
    </div>
  );
}
