"use client";

import { useId } from "react";
import { uxKeys } from "../../lib/ux-keys";
import {
  READING_MAX_DIGITS,
  sanitizeDigits,
  type UnitFormState,
} from "./form-state";

export type UnitField = "name" | "prev" | "curr";

const labelClass = "text-label font-medium text-ink-muted";

// 계량기 숫자창. 라이트는 진한 바탕에 밝은 숫자, 다크는 올린 면에 밝은 테두리로 창을 만든다
const meterClass =
  "h-11 w-full rounded-control border border-ink bg-ink px-3 text-right font-mono text-meter font-semibold text-canvas tabular-nums outline-none placeholder:text-canvas/60 focus-visible:ring-2 focus-visible:ring-action dark:bg-raised dark:text-ink dark:placeholder:text-ink/60";

interface UnitRowProps {
  index: number;
  unit: UnitFormState;
  canRemove: boolean;
  onChange: (field: UnitField, value: string) => void;
  onRemove: () => void;
}

export function UnitRow({
  index,
  unit,
  canRemove,
  onChange,
  onRemove,
}: UnitRowProps) {
  const id = useId();
  const displayName = unit.name.trim() || `${index + 1}번째 호실`;

  return (
    <li
      data-ux-key={uxKeys.multiUnitUtilitySplitter01UnitRow}
      className="flex flex-col gap-3 px-4 py-4"
    >
      <div className="flex items-end gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <label htmlFor={`${id}-name`} className={labelClass}>
            이름
          </label>
          <input
            id={`${id}-name`}
            data-ux-key={uxKeys.multiUnitUtilitySplitter01UnitName}
            type="text"
            value={unit.name}
            placeholder={`${101 + index}호`}
            onChange={(event) => onChange("name", event.target.value)}
            className="h-11 w-full rounded-control border border-hairline bg-raised px-3 text-body text-ink outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-action"
          />
        </div>
        <button
          type="button"
          data-ux-key={uxKeys.multiUnitUtilitySplitter01UnitRemove}
          aria-label={`${displayName} 삭제`}
          disabled={!canRemove}
          onClick={onRemove}
          className="flex size-11 shrink-0 items-center justify-center rounded-control text-ink-muted outline-none focus-visible:ring-2 focus-visible:ring-action disabled:opacity-40"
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
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-prev`} className={labelClass}>
            지난달
          </label>
          <input
            id={`${id}-prev`}
            data-ux-key={uxKeys.multiUnitUtilitySplitter01UnitPrev}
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
            className={meterClass}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-curr`} className={labelClass}>
            이번 달
          </label>
          <input
            id={`${id}-curr`}
            data-ux-key={uxKeys.multiUnitUtilitySplitter01UnitCurr}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={unit.curr}
            placeholder="0000"
            onChange={(event) =>
              onChange(
                "curr",
                sanitizeDigits(event.target.value, READING_MAX_DIGITS),
              )
            }
            className={meterClass}
          />
        </div>
      </div>
    </li>
  );
}
