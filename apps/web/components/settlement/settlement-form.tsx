"use client";

import { useId, useState } from "react";
import { currentMonth, formatThousands } from "../../lib/format";
import { FREE_UNIT_LIMIT, type Method, type Utility } from "../../lib/split";
import { uxKeys } from "../../lib/ux-keys";
import {
  BILL_TOTAL_MAX_DIGITS,
  READING_MAX_DIGITS,
  sanitizeDigits,
  type FormState,
} from "./form-state";
import { UnitRow, type UnitField } from "./unit-row";

const labelClass = "text-label font-medium text-ink-muted";
const fieldClass =
  "h-11 w-full rounded-control border border-hairline bg-raised px-3 text-body text-ink outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-action";

const UTILITY_OPTIONS = [
  {
    value: "electric",
    label: "전기",
    uxKey: uxKeys.multiUnitUtilitySplitter01UtilityElectric,
  },
  {
    value: "water",
    label: "수도",
    uxKey: uxKeys.multiUnitUtilitySplitter01UtilityWater,
  },
] as const satisfies readonly SegmentOption<Utility>[];

const METHOD_OPTIONS = [
  {
    value: "proportional",
    label: "사용량 비례",
    uxKey: uxKeys.multiUnitUtilitySplitter01MethodProportional,
  },
  {
    value: "equal",
    label: "균등",
    uxKey: uxKeys.multiUnitUtilitySplitter01MethodEqual,
  },
  {
    value: "common_split",
    label: "공용분 분리",
    uxKey: uxKeys.multiUnitUtilitySplitter01MethodCommon,
  },
] as const satisfies readonly SegmentOption<Method>[];

// 서버 HTML 에는 오늘 날짜를 넣지 않는다. 정산 월은 hydration 뒤에 채운다
function emptyForm(hydrated: boolean): FormState {
  return {
    month: hydrated ? currentMonth() : "",
    utility: "electric",
    method: "proportional",
    billTotal: "",
    billUsage: "",
    units: [{ id: 1, name: "", prev: "", curr: "" }],
  };
}

export function SettlementForm({ hydrated }: { hydrated: boolean }) {
  const id = useId();
  const [form, setForm] = useState<FormState>(() => emptyForm(hydrated));

  function update(patch: Partial<FormState>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  function changeUnit(unitId: number, field: UnitField, value: string) {
    setForm((prev) => ({
      ...prev,
      units: prev.units.map((unit) =>
        unit.id === unitId ? { ...unit, [field]: value } : unit,
      ),
    }));
  }

  function removeUnit(unitId: number) {
    setForm((prev) => ({
      ...prev,
      units: prev.units.filter((unit) => unit.id !== unitId),
    }));
  }

  function addUnit() {
    if (form.units.length >= FREE_UNIT_LIMIT) return;
    const nextId = Math.max(...form.units.map((unit) => unit.id)) + 1;
    update({
      units: [...form.units, { id: nextId, name: "", prev: "", curr: "" }],
    });
  }

  return (
    <>
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-title font-bold">공과금 정산</h1>
      </header>
      <p className="mt-2 text-body text-ink-muted">
        고지서 총액과 호실 눈금을 넣으면 호실별 금액이 나옵니다.
      </p>

      <section className="mt-6 flex flex-col gap-4 rounded-surface bg-raised p-4">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-month`} className={labelClass}>
            정산 월
          </label>
          <input
            id={`${id}-month`}
            data-ux-key={uxKeys.multiUnitUtilitySplitter01BillMonth}
            type="month"
            value={form.month}
            onChange={(event) => update({ month: event.target.value })}
            className={fieldClass}
          />
        </div>
        <Segmented
          label="공과금"
          options={UTILITY_OPTIONS}
          value={form.utility}
          onSelect={(utility) => update({ utility })}
        />
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-total`} className={labelClass}>
            고지서 총액(원)
          </label>
          <input
            id={`${id}-total`}
            data-ux-key={uxKeys.multiUnitUtilitySplitter01BillTotal}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={formatThousands(form.billTotal)}
            onChange={(event) =>
              update({
                billTotal: sanitizeDigits(
                  event.target.value,
                  BILL_TOTAL_MAX_DIGITS,
                ),
              })
            }
            className={`${fieldClass} text-right tabular-nums`}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-usage`} className={labelClass}>
            고지서 사용량
          </label>
          <input
            id={`${id}-usage`}
            data-ux-key={uxKeys.multiUnitUtilitySplitter01BillUsage}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={form.billUsage}
            placeholder="공용분 분리 때"
            onChange={(event) =>
              update({
                billUsage: sanitizeDigits(
                  event.target.value,
                  READING_MAX_DIGITS,
                ),
              })
            }
            className={`${fieldClass} text-right tabular-nums`}
          />
        </div>
        <Segmented
          label="배분 방식"
          options={METHOD_OPTIONS}
          value={form.method}
          onSelect={(method) => update({ method })}
        />
      </section>

      <section className="mt-6" aria-labelledby={`${id}-units`}>
        <div className="flex items-center gap-2">
          <h2 id={`${id}-units`} className="text-section font-bold">
            호실
          </h2>
          <span className="rounded-full border border-hairline px-2.5 py-0.5 text-meta text-ink-muted">
            무료로 4호실까지
          </span>
        </div>
        <ul className="mt-3 divide-y divide-divider rounded-surface bg-raised">
          {form.units.map((unit, index) => (
            <UnitRow
              key={unit.id}
              index={index}
              unit={unit}
              canRemove={form.units.length > 1}
              onChange={(field, value) => changeUnit(unit.id, field, value)}
              onRemove={() => removeUnit(unit.id)}
            />
          ))}
        </ul>
        <button
          type="button"
          data-ux-key={uxKeys.multiUnitUtilitySplitter01UnitAdd}
          onClick={addUnit}
          className="mt-3 h-11 w-full rounded-control border border-hairline bg-raised text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action"
        >
          호실 추가
        </button>
      </section>

      <p className="mt-6 text-label text-ink-muted">
        사설 계량기 눈금으로 나눈 참고 금액입니다.
      </p>
    </>
  );
}

interface SegmentOption<T extends string> {
  value: T;
  label: string;
  uxKey: string;
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onSelect,
}: {
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onSelect: (value: T) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <span id={id} className={labelClass}>
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={id}
        className="flex gap-0.5 rounded-control bg-canvas p-0.5"
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              data-ux-key={option.uxKey}
              aria-pressed={selected}
              onClick={() => onSelect(option.value)}
              className={`h-11 min-w-0 flex-1 rounded-segment border px-2 text-body font-medium outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
                selected
                  ? "border-action bg-action text-on-action"
                  : "border-hairline bg-raised text-ink"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
