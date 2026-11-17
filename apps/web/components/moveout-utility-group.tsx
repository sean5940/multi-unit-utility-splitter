"use client";

import { useId } from "react";
import { formatThousands } from "../lib/format";
import {
  parseCount,
  utilityUnit,
  type MeterInput,
  type MoveoutBasis,
  type MoveoutUtility,
} from "../lib/moveout";
import { uxKeys } from "../lib/ux-keys";
import {
  BILL_TOTAL_MAX_DIGITS,
  READING_MAX_DIGITS,
} from "./settlement/form-state";
import { errorBorderClass } from "./settlement/unit-row";

export const labelClass = "text-label font-medium text-ink-muted";
export const fieldBaseClass =
  "h-11 w-full rounded-control bg-raised px-3 text-body text-ink outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-action";
export const fieldBorderClass = "border border-hairline";

// 계량기 숫자창. 정산 입력 화면의 눈금 칸과 같은 재료다
const meterClass =
  "h-11 w-full rounded-control bg-ink px-3 text-right font-mono text-meter font-semibold text-canvas tabular-nums outline-none placeholder:text-canvas/60 focus-visible:ring-2 focus-visible:ring-action dark:bg-raised dark:text-ink dark:placeholder:text-ink/60";
const meterBorderClass = "border border-ink";

const UTILITY_TITLE = { electric: "전기", water: "수도" } as const;

const METER_ERROR =
  "퇴실일 눈금이 지난 정산 눈금보다 작습니다. 지난 정산 눈금보다 크거나 같은 값을 넣어 주세요.";

function shownCount(value: number | null): string {
  return value === null ? "" : String(value);
}

function shownWon(value: number | null): string {
  return value === null ? "" : formatThousands(String(value));
}

// 칸 바로 아래 원인·고치는 법 문장. 칸의 aria-describedby 가 이 요소의 id 를 가리키고 Key 도 같은 요소에 단다
export function MoveoutFieldError({
  id,
  uxKey,
  message,
}: {
  id: string;
  uxKey: string;
  message: string;
}) {
  return (
    <p
      id={id}
      data-ux-key={uxKey}
      className="flex gap-1.5 text-label break-keep text-error"
    >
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
      <span>{message}</span>
    </p>
  );
}

interface MoveoutUtilityGroupProps {
  utility: MoveoutUtility;
  basis: MoveoutBasis;
  meter: MeterInput;
  monthShare: number | null;
  meterDecreased: boolean;
  onMeterChange: (field: keyof MeterInput, value: number | null) => void;
  onMonthShareChange: (value: number | null) => void;
}

// 공과금 하나의 입력 면. 눈금 방식은 고지서 두 칸과 숫자창 두 칸, 거주 일수 방식은 한 달 몫 한 칸이다
export function MoveoutUtilityGroup({
  utility,
  basis,
  meter,
  monthShare,
  meterDecreased,
  onMeterChange,
  onMonthShareChange,
}: MoveoutUtilityGroupProps) {
  const id = useId();
  const unit = utilityUnit(utility);
  const meterErrorId = `${id}-meter-error`;
  const hintId = `${id}-share-hint`;

  return (
    <section
      data-ux-key={uxKeys.multiUnitUtilitySplitterI301UtilityGroup}
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-3 rounded-surface bg-raised p-4"
    >
      <h2 id={`${id}-title`} className="text-section font-bold">
        {UTILITY_TITLE[utility]}
      </h2>
      {basis === "meter" ? (
        <>
          <p className="text-label break-keep text-ink-muted">
            지난 고지서의 건물 전체 값과 이 호실 눈금
          </p>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-total`} className={labelClass}>
              고지서 총액(원)
            </label>
            <input
              id={`${id}-total`}
              data-ux-key={uxKeys.multiUnitUtilitySplitterI301BillTotal}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={shownWon(meter.billTotal)}
              onChange={(event) =>
                onMeterChange(
                  "billTotal",
                  parseCount(event.target.value, BILL_TOTAL_MAX_DIGITS),
                )
              }
              className={`${fieldBaseClass} ${fieldBorderClass} text-right tabular-nums`}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-usage`} className={labelClass}>
              고지서 사용량({unit})
            </label>
            <input
              id={`${id}-usage`}
              data-ux-key={uxKeys.multiUnitUtilitySplitterI301BillUsage}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={shownCount(meter.billUsage)}
              onChange={(event) =>
                onMeterChange(
                  "billUsage",
                  parseCount(event.target.value, READING_MAX_DIGITS),
                )
              }
              className={`${fieldBaseClass} ${fieldBorderClass} text-right tabular-nums`}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor={`${id}-prev`} className={labelClass}>
                지난 정산 눈금
              </label>
              <input
                id={`${id}-prev`}
                data-ux-key={uxKeys.multiUnitUtilitySplitterI301MeterPrev}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={shownCount(meter.prev)}
                placeholder="0000"
                onChange={(event) =>
                  onMeterChange(
                    "prev",
                    parseCount(event.target.value, READING_MAX_DIGITS),
                  )
                }
                className={`${meterClass} ${meterBorderClass}`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor={`${id}-moveout`} className={labelClass}>
                퇴실일 눈금
              </label>
              <input
                id={`${id}-moveout`}
                data-ux-key={uxKeys.multiUnitUtilitySplitterI301MeterMoveout}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={shownCount(meter.moveout)}
                placeholder="0000"
                aria-invalid={meterDecreased || undefined}
                aria-describedby={meterDecreased ? meterErrorId : undefined}
                onChange={(event) =>
                  onMeterChange(
                    "moveout",
                    parseCount(event.target.value, READING_MAX_DIGITS),
                  )
                }
                className={`${meterClass} ${
                  meterDecreased ? errorBorderClass : meterBorderClass
                }`}
              />
            </div>
          </div>
          {meterDecreased && (
            <MoveoutFieldError
              id={meterErrorId}
              uxKey={uxKeys.multiUnitUtilitySplitterI301MeterError}
              message={METER_ERROR}
            />
          )}
        </>
      ) : (
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-share`} className={labelClass}>
            이 호실 한 달 몫(원)
          </label>
          <input
            id={`${id}-share`}
            data-ux-key={uxKeys.multiUnitUtilitySplitterI301MonthShare}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={shownWon(monthShare)}
            aria-describedby={hintId}
            onChange={(event) =>
              onMonthShareChange(
                parseCount(event.target.value, BILL_TOTAL_MAX_DIGITS),
              )
            }
            className={`${fieldBaseClass} ${fieldBorderClass} text-right tabular-nums`}
          />
          <p
            id={hintId}
            data-ux-key={uxKeys.multiUnitUtilitySplitterI401MonthShareHint}
            className="text-label break-keep text-ink-muted"
          >
            격월 고지서면 두 달 치 호실 몫의 절반을 넣어 주세요.
          </p>
        </div>
      )}
    </section>
  );
}
