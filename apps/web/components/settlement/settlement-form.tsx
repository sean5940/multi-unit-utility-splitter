"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  hasNextMonthStarted,
  maybeTrackCycleReturn,
  track,
  trackHistoryDoorClick,
  trackMidmonthDoorClick,
  trackNextMonthStart,
} from "../../lib/analytics";
import { currentMonth, formatThousands, formatWon } from "../../lib/format";
import { consumeMoveoutReferral } from "../../lib/moveout-analytics";
import { MOVEOUT_PATH } from "../../lib/moveout-notice";
import { isSettlementMonthMissing } from "../../lib/settlement-file";
import {
  FREE_UNIT_LIMIT,
  isAwaitingBillTotal,
  splitBill,
  type Method,
  type SettlementInput,
  type Utility,
} from "../../lib/split";
import {
  clearPrevTotalHint,
  loadDraft,
  loadPrevTotalHint,
  loadSettlement,
  prevTotalHintFor,
  saveDraft,
  savePrevTotalHint,
  saveSettlement,
  startNextMonth,
  type PrevTotalHint,
} from "../../lib/storage";
import { uxKeys } from "../../lib/ux-keys";
import { ActionBar } from "../action-bar";
import { HistoryDoor } from "../history-door";
import { MidmonthDoor } from "../midmonth-door";
import { PageShell } from "../page-shell";
import { SettlementFileBar } from "../settlement-file-bar";
import { SubscribeDialog, type SubscribeVariant } from "../subscribe-dialog";
import { BottomBar } from "./bottom-bar";
import {
  BILL_TOTAL_MAX_DIGITS,
  fromInput,
  READING_MAX_DIGITS,
  sanitizeDigits,
  toInput,
  type FormState,
} from "./form-state";
import {
  errorBorderClass,
  FieldError,
  UnitRow,
  type UnitField,
} from "./unit-row";

const labelClass = "text-label font-medium text-ink-muted";
const fieldBaseClass =
  "h-11 w-full rounded-control bg-raised px-3 text-body text-ink placeholder:text-ink-muted";
const fieldBorderClass = "border border-hairline";
const fieldClass = `${fieldBaseClass} ${fieldBorderClass}`;

const USAGE_SUM_ERROR =
  "호실 사용량 합이 고지서 사용량보다 큽니다. 고지서의 사용량이나 호실 눈금을 다시 확인해 주세요.";

const MONTH_ERROR =
  "정산 월이 비어 있어 파일로 내보내지 않았습니다. 정산 월을 넣고 다시 눌러 주세요.";

const UTILITY_OPTIONS = [
  {
    value: "electric",
    label: "전기",
    uxKey: uxKeys.multiUnitUtilitySplitterI201UtilityElectric,
  },
  {
    value: "water",
    label: "수도",
    uxKey: uxKeys.multiUnitUtilitySplitterI201UtilityWater,
  },
] as const satisfies readonly SegmentOption<Utility>[];

const METHOD_OPTIONS = [
  {
    value: "proportional",
    label: "사용량 비례",
    uxKey: uxKeys.multiUnitUtilitySplitterI201MethodProportional,
  },
  {
    value: "equal",
    label: "균등",
    uxKey: uxKeys.multiUnitUtilitySplitterI201MethodEqual,
  },
  {
    value: "common_split",
    label: "공용분 분리",
    uxKey: uxKeys.multiUnitUtilitySplitterI201MethodCommon,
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

// 같은 탭의 작성 중 입력(draft) → 저장된 정산 → 빈 상태 순으로 채운다.
// 「다음 달 정산 시작」 은 화면을 열 때 저장된 정산이 있었거나 완결된 정산 파일을 불러온 뒤에 보인다
function initialState(hydrated: boolean): {
  form: FormState;
  hasSaved: boolean;
  prevHint: PrevTotalHint | null;
} {
  if (!hydrated) {
    return { form: emptyForm(false), hasSaved: false, prevHint: null };
  }
  const saved = loadSettlement();
  const stored = loadDraft() ?? saved;
  return {
    form: stored ? fromInput(stored) : emptyForm(true),
    hasSaved: saved !== null,
    prevHint: loadPrevTotalHint(),
  };
}

export function SettlementForm({ hydrated }: { hydrated: boolean }) {
  const id = useId();
  const router = useRouter();
  const [initial] = useState(() => initialState(hydrated));
  const [form, setForm] = useState<FormState>(initial.form);
  const [hasSaved, setHasSaved] = useState(initial.hasSaved);
  // 지난달 총액 참고 문구. 정산 월이 표지의 달과 같을 때만 보인다
  const [prevHint, setPrevHint] = useState(initial.prevHint);
  // 열린 구독 안내 창. null 이면 창을 그리지 않는다
  const [dialog, setDialog] = useState<SubscribeVariant | null>(null);
  // 이 방문에서 「다음 달 정산 시작」 을 누른 뒤에만 이력 입구를 보인다. 저장하지 않는다
  const [historyDoorShown, setHistoryDoorShown] = useState(false);
  const doorRef = useRef<HTMLButtonElement>(null);
  const unitAddRef = useRef<HTMLButtonElement>(null);
  const midmonthDoorRef = useRef<HTMLButtonElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  // 정산 월이 빈 채 내보내기를 눌러 막혔는지. 올바른 달이 들어오면 끈다
  const [monthBlocked, setMonthBlocked] = useState(false);
  // 이 화면을 연 뒤 이번 달 눈금을 사용자가 처음 바꿨는지. 동의 여부와 상관없이 켜서
  // 동의 전에 시작한 계산을 동의 뒤에 다시 세지 않는다.
  // 퇴실 페이지에서 넘어온 표지도 이때 한 번만 읽으므로 moveout_main_calc_start 도 같다
  const calcStartedRef = useRef(false);

  const currentInput = toInput(form);
  const outcome = splitBill(currentInput);
  const result = outcome.ok ? outcome.result : null;
  const errors = outcome.ok ? [] : outcome.errors;
  const decreasedUnits = new Set(
    errors.flatMap((error) =>
      error.kind === "reading_decreased" ? [error.unitIndex] : [],
    ),
  );
  const usageSumExceeded = errors.some(
    (error) => error.kind === "usage_sum_exceeds_bill",
  );
  const usageErrorId = `${id}-usage-error`;
  const monthErrorId = `${id}-month-error`;
  const prevTotal = prevTotalHintFor(prevHint, currentInput.month);
  const awaitingTotal = isAwaitingBillTotal(currentInput);
  const prevTotalId = `${id}-prev-total`;
  const totalWaitId = `${id}-total-wait`;
  const billTotalDescribedBy =
    [
      prevTotal !== null ? prevTotalId : null,
      awaitingTotal ? totalWaitId : null,
    ]
      .filter((value) => value !== null)
      .join(" ") || undefined;

  // 서버 키 폼의 빈 값이 저장소를 덮지 않게 hydration 뒤에만 쓴다
  useEffect(() => {
    if (!hydrated) return;
    const input = toInput(form);
    saveDraft(input);
    if (splitBill(input).ok) saveSettlement(input);
  }, [hydrated, form]);

  // 지난달 총액이 있으면 다음 달 참고 문구로 남기고 비어 있으면 앞서 남은 문구를 지운다.
  // 포커스는 옮기지 않는다
  function handleStartNextMonth() {
    setMonthBlocked(false);
    const saved = loadSettlement();
    if (!saved) return;
    setHistoryDoorShown(true);
    const { input, prevTotal } = startNextMonth(saved);
    setForm(fromInput(input));
    if (prevTotal !== null) {
      const hint = { month: input.month, total: prevTotal };
      savePrevTotalHint(hint);
      setPrevHint(hint);
    } else {
      clearPrevTotalHint();
      setPrevHint(null);
    }
    trackNextMonthStart(prevTotal !== null ? "shown" : "none");
  }

  // 파일 내용으로 입력을 덮어쓰고 바로 저장한다. changeUnit 을 거치지 않아 calc_start 로 세지 않는다.
  // 불러온 입력은 다음 달 정산이 아니므로 지난달 총액 문구를 지운다
  function importSettlement(input: SettlementInput) {
    clearPrevTotalHint();
    setPrevHint(null);
    setForm(fromInput(input));
    setMonthBlocked(false);
    saveDraft(input);
    if (splitBill(input).ok) {
      saveSettlement(input);
      // 저장소를 못 쓰는 브라우저에서는 다음 달 정산을 시작할 수 없으니 실제로 저장됐을 때만 버튼을 보인다
      if (loadSettlement() !== null) setHasSaved(true);
    }
  }

  function openNotice() {
    saveSettlement(toInput(form));
    router.push("/notice");
  }

  function update(patch: Partial<FormState>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  function blockExport() {
    setMonthBlocked(true);
    monthRef.current?.focus();
  }

  // 다시 비워도 문장을 되살리지 않는다. 막힘은 내보내기를 누른 순간에만 켠다
  function changeMonth(month: string) {
    update({ month });
    if (!isSettlementMonthMissing({ ...currentInput, month })) {
      setMonthBlocked(false);
    }
  }

  // 불러오기·다음 달 채우기는 이 핸들러를 거치지 않으므로 calc_start 로 세지 않는다
  function changeUnit(unitId: number, field: UnitField, value: string) {
    if (field === "curr" && !calcStartedRef.current) {
      calcStartedRef.current = true;
      const params = { utility: form.utility, method: form.method };
      track({ name: "calc_start", params });
      if (consumeMoveoutReferral()) {
        track({ name: "moveout_main_calc_start", params });
      }
      maybeTrackCycleReturn();
    }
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

  // 무료 한도(4호실)에서는 호실을 늘리지 않고 한도 창을 연다
  function addUnit() {
    if (form.units.length >= FREE_UNIT_LIMIT) {
      setDialog({ kind: "limit" });
      track({ name: "unit_limit_hit", params: {} });
      track({ name: "pricing_view", params: { source: "dialog" } });
      if (hasNextMonthStarted()) {
        track({
          name: "next_month_pricing_view",
          params: { source: "dialog" },
        });
      }
      return;
    }
    const nextId = Math.max(...form.units.map((unit) => unit.id)) + 1;
    update({
      units: [...form.units, { id: nextId, name: "", prev: "", curr: "" }],
    });
  }

  // 누를 때마다 클릭 이벤트를 보내고 이력 머리 문구로 구독 안내 창을 연다
  function openHistory() {
    trackHistoryDoorClick("next_month");
    setDialog({ kind: "history", screen: "01" });
  }

  // 누를 때마다 클릭 이벤트를 보내고 달 중간 머리 문구로 구독 안내 창을 연다
  function openMidmonth() {
    trackMidmonthDoorClick();
    setDialog({ kind: "midmonth" });
  }

  return (
    <PageShell
      contentKey={uxKeys.epic2026111901Content}
      actionBar={
        <ActionBar uxKey={uxKeys.epic2026111901ActionBar}>
          {historyDoorShown && (
            <div className="pt-2">
              <HistoryDoor
                placement="next_month"
                uxKey={uxKeys.multiUnitUtilitySplitterI601HistoryDoor}
                buttonRef={doorRef}
                onOpen={openHistory}
              />
            </div>
          )}
          <BottomBar
            total={result ? result.total : null}
            onOpenNotice={openNotice}
          />
        </ActionBar>
      }
    >
      {/* 폭 960 이상에서는 제목 줄이 두 단에 걸치고 고지서 단과 호실 단이 나란히 선다
          (globals.css 의 settle-layout). DOM 순서는 폰과 같다 */}
      <div className="settle-layout">
        <div className="settle-head">
          <h1
            data-ux-key={uxKeys.epic2026111901ScreenTitle}
            tabIndex={-1}
            className="settle-title text-title font-bold"
          >
            공과금 정산
          </h1>
          {hasSaved && (
            <button
              type="button"
              data-ux-key={uxKeys.multiUnitUtilitySplitterI201NextMonth}
              onClick={handleStartNextMonth}
              className="settle-next h-11 shrink-0 rounded-control border border-hairline bg-raised px-4 text-body font-medium text-ink"
            >
              다음 달 정산 시작
            </button>
          )}
          {!hasSaved && (
            <p className="settle-desc mt-2 text-body text-ink-muted">
              고지서 총액과 호실 눈금을 넣으면 호실별 금액이 나옵니다.
            </p>
          )}
          <div className="settle-files">
            <SettlementFileBar
              input={currentInput}
              onImport={importSettlement}
              onExportBlocked={blockExport}
              exportDescribedBy={monthBlocked ? monthErrorId : undefined}
            />
          </div>
        </div>

        <section className="settle-bill mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-month`} className={labelClass}>
              정산 월
            </label>
            <input
              ref={monthRef}
              id={`${id}-month`}
              data-ux-key={uxKeys.multiUnitUtilitySplitterI201BillMonth}
              type="month"
              value={form.month}
              aria-invalid={monthBlocked || undefined}
              aria-describedby={monthBlocked ? monthErrorId : undefined}
              onChange={(event) => changeMonth(event.target.value)}
              className={`${fieldBaseClass} ${
                monthBlocked ? errorBorderClass : fieldBorderClass
              }`}
            />
          </div>
          <Segmented
            label="공과금"
            options={UTILITY_OPTIONS}
            value={form.utility}
            onSelect={(utility) => update({ utility })}
          />
          {/* 정산 월·공과금 줄 아래. 묶음 사이 간격을 줄여 라벨과 칸 사이만큼 붙인다 */}
          {monthBlocked && (
            <p
              id={monthErrorId}
              role="alert"
              data-ux-key={uxKeys.multiUnitUtilitySplitterI402MonthError}
              className="-mt-3 flex gap-1.5 text-label text-error"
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
              {MONTH_ERROR}
            </p>
          )}
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-total`} className={labelClass}>
              고지서 총액(원)
            </label>
            <input
              id={`${id}-total`}
              data-ux-key={uxKeys.multiUnitUtilitySplitterI201BillTotal}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={formatThousands(form.billTotal)}
              aria-describedby={billTotalDescribedBy}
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
            {prevTotal !== null && (
              <p
                id={prevTotalId}
                data-ux-key={uxKeys.multiUnitUtilitySplitterI501PrevTotalHint}
                className="text-meta break-keep text-ink-muted tabular-nums"
              >
                {`지난달 총액 ${formatWon(prevTotal)}`}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-usage`} className={labelClass}>
              고지서 사용량
            </label>
            <input
              id={`${id}-usage`}
              data-ux-key={uxKeys.multiUnitUtilitySplitterI201BillUsage}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={form.billUsage}
              placeholder="공용분 분리 때"
              aria-invalid={usageSumExceeded || undefined}
              aria-describedby={usageSumExceeded ? usageErrorId : undefined}
              onChange={(event) =>
                update({
                  billUsage: sanitizeDigits(
                    event.target.value,
                    READING_MAX_DIGITS,
                  ),
                })
              }
              className={`${fieldBaseClass} ${
                usageSumExceeded ? errorBorderClass : fieldBorderClass
              } text-right tabular-nums`}
            />
            {usageSumExceeded && (
              <FieldError
                id={usageErrorId}
                uxKey={uxKeys.multiUnitUtilitySplitterI201UsageSumError}
                message={USAGE_SUM_ERROR}
              />
            )}
          </div>
          <Segmented
            label="배분 방식"
            options={METHOD_OPTIONS}
            value={form.method}
            onSelect={(method) => update({ method })}
          />
        </section>

        <div className="settle-units">
          <section className="mt-6" aria-labelledby={`${id}-units`}>
            <div className="flex items-center gap-2">
              <h2
                id={`${id}-units`}
                data-ux-key={uxKeys.epic2026111901UnitTitle}
                className="text-section font-bold"
              >
                호실
              </h2>
              <span className="rounded-full border border-hairline px-2.5 py-0.5 text-meta text-ink-muted">
                무료로 4호실까지
              </span>
            </div>
            <div className="mt-3 border-t-2 border-ink">
              {/* 폭 600 이상 표 머리. 줄마다의 칸이 같은 라벨을 접근 이름으로 가지므로 읽지 않게 숨긴다 */}
              <div
                aria-hidden="true"
                className="unit-row-head hidden border-b border-divider py-2 text-label font-medium text-ink-muted mid:grid"
              >
                <span>이름</span>
                <span>지난달</span>
                <span>이번 달</span>
              </div>
              <ul className="divide-y divide-divider">
                {form.units.map((unit, index) => (
                  <UnitRow
                    key={unit.id}
                    index={index}
                    unit={unit}
                    canRemove={form.units.length > 1}
                    readingDecreased={decreasedUnits.has(index)}
                    result={result ? result.units[index] : null}
                    onChange={(field, value) =>
                      changeUnit(unit.id, field, value)
                    }
                    onRemove={() => removeUnit(unit.id)}
                  />
                ))}
              </ul>
              {/* 기다리는 상태라 오류 색·아이콘을 쓰지 않는다 */}
              {awaitingTotal && (
                <p
                  id={totalWaitId}
                  role="status"
                  data-ux-key={uxKeys.multiUnitUtilitySplitterI501TotalWait}
                  className="border-t border-divider py-3 text-label break-keep text-ink-muted"
                >
                  고지서 총액을 넣으면 호실 금액이 나옵니다.
                </p>
              )}
            </div>
            <button
              type="button"
              ref={unitAddRef}
              data-ux-key={uxKeys.multiUnitUtilitySplitterI201UnitAdd}
              onClick={addUnit}
              className="mt-3 h-11 w-full rounded-control border border-hairline bg-raised text-body font-medium text-ink"
            >
              호실 추가
            </button>
          </section>

          {(decreasedUnits.size > 0 || usageSumExceeded) && (
            <p className="mt-6 text-body text-ink">
              표시한 칸을 고치면 호실 금액이 나옵니다.
            </p>
          )}
          {result &&
            result.commonAmount !== null &&
            result.commonUsage !== null &&
            result.commonPerUnit !== null && (
              <p
                data-ux-key={uxKeys.multiUnitUtilitySplitterI201CommonShare}
                className="mt-6 text-body text-ink tabular-nums"
              >
                {`공용분 ${formatWon(result.commonAmount)}(사용량 ${result.commonUsage})을 호실마다 ${formatWon(result.commonPerUnit)}씩 더했습니다.`}
              </p>
            )}
          <p className="mt-6 text-label text-ink-muted">
            사설 계량기 눈금으로 나눈 참고 금액입니다.
          </p>
          <div className="mt-6">
            <MidmonthDoor ref={midmonthDoorRef} onOpen={openMidmonth} />
          </div>
          <p className="mt-2 text-body break-keep text-ink-muted">
            달 중간에 나가는 호실이 있으면{" "}
            <Link
              href={MOVEOUT_PATH}
              data-ux-key={uxKeys.multiUnitUtilitySplitterI302MoveoutLink}
              className="inline-flex min-h-11 items-center rounded-control font-medium text-ink underline underline-offset-4"
            >
              퇴실 일할 계산기
            </Link>
          </p>
        </div>
      </div>
      {dialog && (
        <SubscribeDialog
          variant={dialog}
          returnFocusRef={
            {
              limit: unitAddRef,
              history: doorRef,
              midmonth: midmonthDoorRef,
            }[dialog.kind]
          }
          onClose={() => setDialog(null)}
        />
      )}
    </PageShell>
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
              className={`h-11 min-w-0 flex-1 rounded-segment border px-2 text-body ${
                selected
                  ? "border-selected bg-selected font-bold text-on-selected"
                  : "border-hairline bg-raised font-medium text-ink"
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
