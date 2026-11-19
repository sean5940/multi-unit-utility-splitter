"use client";

import { useId, useState } from "react";
import { formatRatio, formatWon } from "../../lib/format";
import { MAX_UNIT_NAME_LENGTH } from "../../lib/settlement-file";
import type { UnitResult } from "../../lib/split";
import { uxKeys } from "../../lib/ux-keys";
import {
  READING_MAX_DIGITS,
  sanitizeDigits,
  type UnitFormState,
} from "./form-state";

export type UnitField = "name" | "prev" | "curr";

// 폭 600 이상에서는 표 머리가 라벨을 한 번만 보이므로 줄마다의 라벨은 화면에서만 감추고 접근 이름으로 남긴다
const labelClass = "text-label font-medium text-ink-muted mid:sr-only";

// 계량기 숫자창. 두 테마 모두 검은 판에 밝은 숫자다. 다크는 판이 바탕보다 어두워 밝은 테두리로 창 모양을 남긴다
const meterClass =
  "h-11 w-full rounded-meter bg-panel px-3 text-right font-mono text-meter font-semibold text-on-panel tabular-nums placeholder:text-on-panel-muted";
const meterBorderClass = "border border-panel dark:border-hairline";
// 오류는 색만으로 알리지 않는다. 테두리를 2px 로 두껍게 하고 칸 아래에 문장을 둔다
export const errorBorderClass = "border-2 border-error";

const READING_ERROR =
  "이번 달 눈금이 지난달 눈금보다 작습니다. 계량기를 다시 읽어 이번 달 눈금을 고쳐 주세요.";

interface UnitRowProps {
  index: number;
  unit: UnitFormState;
  canRemove: boolean;
  readingDecreased: boolean;
  result: UnitResult | null;
  onChange: (field: UnitField, value: string) => void;
  onRemove: () => void;
}

export function UnitRow({
  index,
  unit,
  canRemove,
  readingDecreased,
  result,
  onChange,
  onRemove,
}: UnitRowProps) {
  const id = useId();
  const displayName = unit.name.trim() || `${index + 1}번째 호실`;
  // 숫자를 치는 동안 중간값이 지난달보다 작아 문장이 깜박이지 않게, 이번 달 칸을 떠난 뒤에 보인다
  const [currFocused, setCurrFocused] = useState(false);
  const showReadingError = readingDecreased && !currFocused;
  const errorId = `${id}-reading-error`;

  return (
    // 칸 배치는 globals.css 의 unit-row 규칙에 있다. 묶음 div 에 contents 를 걸어 칸들을 grid 항목으로
    // 만들고 DOM 순서(이름 → 삭제 → 지난달 → 이번 달 → 결과)는 바꾸지 않는다
    <li
      data-ux-key={uxKeys.multiUnitUtilitySplitterI201UnitRow}
      className="unit-row py-4"
    >
      <div className="contents">
        <div className="unit-name flex min-w-0 flex-col gap-1">
          <label htmlFor={`${id}-name`} className={labelClass}>
            이름
          </label>
          <input
            id={`${id}-name`}
            data-ux-key={uxKeys.multiUnitUtilitySplitterI201UnitName}
            type="text"
            // 정산 파일 검사가 받는 길이와 맞춰 내보낸 파일을 다시 불러올 수 있게 한다
            maxLength={MAX_UNIT_NAME_LENGTH}
            value={unit.name}
            placeholder={`${101 + index}호`}
            onChange={(event) => onChange("name", event.target.value)}
            className="h-11 w-full rounded-control border border-hairline bg-raised px-3 text-body text-ink placeholder:text-ink-muted"
          />
        </div>
        <button
          type="button"
          data-ux-key={uxKeys.multiUnitUtilitySplitterI201UnitRemove}
          aria-label={`${displayName} 삭제`}
          disabled={!canRemove}
          onClick={onRemove}
          className="unit-remove flex size-11 shrink-0 items-center justify-center rounded-control text-ink-muted disabled:opacity-40"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3.5 5.5h13M8 5.5V3.75h4V5.5M5.5 5.5l.75 11h7.5l.75-11M8.5 9v4.5M11.5 9v4.5" />
          </svg>
        </button>
      </div>
      <div className="contents">
        <div className="unit-prev flex min-w-0 flex-col gap-1">
          <label htmlFor={`${id}-prev`} className={labelClass}>
            지난달
          </label>
          <input
            id={`${id}-prev`}
            data-ux-key={uxKeys.multiUnitUtilitySplitterI201UnitPrev}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={unit.prev}
            placeholder="0000"
            onChange={(event) =>
              onChange(
                "prev",
                sanitizeDigits(event.target.value, READING_MAX_DIGITS),
              )
            }
            className={`${meterClass} ${meterBorderClass}`}
          />
        </div>
        <div className="unit-curr flex min-w-0 flex-col gap-1">
          <label htmlFor={`${id}-curr`} className={labelClass}>
            이번 달
          </label>
          <input
            id={`${id}-curr`}
            data-ux-key={uxKeys.multiUnitUtilitySplitterI201UnitCurr}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={unit.curr}
            placeholder="0000"
            aria-invalid={showReadingError || undefined}
            aria-describedby={showReadingError ? errorId : undefined}
            onFocus={() => setCurrFocused(true)}
            onBlur={() => setCurrFocused(false)}
            onChange={(event) =>
              onChange(
                "curr",
                sanitizeDigits(event.target.value, READING_MAX_DIGITS),
              )
            }
            className={`${meterClass} ${
              showReadingError ? errorBorderClass : meterBorderClass
            }`}
          />
        </div>
      </div>
      {showReadingError && (
        <div className="unit-error">
          <FieldError
            id={errorId}
            uxKey={uxKeys.multiUnitUtilitySplitterI201ReadingError}
            message={READING_ERROR}
          />
        </div>
      )}
      {/* 폭 600 이상에서는 좁은 결과 칸 안에서 줄을 바꿔 가로로 넘치지 않는다 */}
      {result && (
        <div
          data-ux-key={uxKeys.multiUnitUtilitySplitterI201ResultRow}
          className="unit-result flex flex-wrap items-baseline justify-between gap-x-3"
        >
          <span className="text-label text-ink-muted tabular-nums">
            사용량 {result.usage}
          </span>
          <span className="flex flex-wrap items-baseline gap-x-3">
            <span
              data-ux-key={uxKeys.multiUnitUtilitySplitterI201ResultRatio}
              className="text-label text-ink-muted tabular-nums"
            >
              {formatRatio(result.ratioPct)}
            </span>
            <span
              data-ux-key={uxKeys.multiUnitUtilitySplitterI201ResultAmount}
              className="text-amount font-bold tabular-nums"
            >
              {formatWon(result.amount)}
            </span>
          </span>
        </div>
      )}
    </li>
  );
}

// 칸 바로 아래에 붙는 원인·고치는 법 문장. 칸은 aria-describedby 로 이 id 를 가리킨다
export function FieldError({
  id,
  uxKey,
  message,
}: {
  id: string;
  uxKey: string;
  message: string;
}) {
  return (
    <p id={id} className="flex gap-1.5 text-label text-error">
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
      <span data-ux-key={uxKey}>{message}</span>
    </p>
  );
}
