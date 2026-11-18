"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  getConsent,
  onConsentChange,
  subscribeConsent,
  track,
} from "../lib/analytics";
import { formatWon } from "../lib/format";
import {
  calcMoveout,
  emptyMoveoutInput,
  fillStartDate,
  moveoutSpan,
  utilityUnit,
  type DateTouch,
  type DayRule,
  type DaysShare,
  type MeterInput,
  type MoveoutBasis,
  type MoveoutDateField,
  type MoveoutError,
  type MoveoutInput,
  type MoveoutResult,
  type MoveoutSpan,
  type MoveoutUtility,
  type MoveoutUtilityChoice,
  type UtilityShare,
} from "../lib/moveout";
import {
  isOrganicSearchLanding,
  markMoveoutCalc,
  moveoutCalcParams,
  moveoutParams,
} from "../lib/moveout-analytics";
import {
  buildMoveoutNotice,
  FIXED30_CAP_NOTE,
  MOVEOUT_PATH,
  MOVEOUT_REFERENCE_NOTE,
  segmentBasisLabel,
} from "../lib/moveout-notice";
import { MAX_UNIT_NAME_LENGTH } from "../lib/settlement-file";
import { uxKeys } from "../lib/ux-keys";
import { ConsentBanner } from "./consent-banner";
import {
  fieldBaseClass,
  fieldBorderClass,
  labelClass,
  MoveoutFieldError,
  MoveoutUtilityGroup,
} from "./moveout-utility-group";
import { MoveoutNoticePanel } from "./moveout-notice-panel";
import { BottomDock } from "./settlement/bottom-dock";
import { errorBorderClass } from "./settlement/unit-row";

const DATE_FORMAT_ERROR =
  "날짜 꼴이 맞지 않거나 달력에 없는 날짜입니다. 2026-12-10 같은 꼴로 달력에 있는 날짜를 넣어 주세요.";
const MOVEOUT_BEFORE_START_ERROR =
  "퇴실일이 일할 시작일보다 앞섭니다. 일할 시작일과 같거나 그 뒤 날짜를 넣어 주세요.";
const START_TOO_EARLY_ERROR =
  "일할 시작일이 너무 이릅니다. 퇴실일이 속한 달이나 그 앞 달의 날짜를 넣어 주세요.";
const RESULT_EMPTY = {
  meter: "퇴실일과 고지서·눈금 칸을 채우면 퇴실 몫이 나옵니다.",
  days: "퇴실일과 한 달 몫 칸을 채우면 퇴실 몫이 나옵니다.",
} as const;
const CONSENT_DATA_NOTE =
  "퇴실 계산에 넣은 값은 저장하지 않고 이 기기 밖으로 보내지 않습니다.";

const UTILITY_LABEL = { electric: "전기", water: "수도" } as const;

const UTILITY_OPTIONS = [
  {
    value: "electric",
    label: "전기",
    uxKey: uxKeys.multiUnitUtilitySplitterI301UtilityElectric,
  },
  {
    value: "water",
    label: "수도",
    uxKey: uxKeys.multiUnitUtilitySplitterI301UtilityWater,
  },
  {
    value: "both",
    label: "둘 다",
    uxKey: uxKeys.multiUnitUtilitySplitterI301UtilityBoth,
  },
] as const satisfies readonly SegmentOption<MoveoutUtilityChoice>[];

const BASIS_OPTIONS = [
  {
    value: "meter",
    label: "눈금",
    uxKey: uxKeys.multiUnitUtilitySplitterI301BasisMeter,
  },
  {
    value: "days",
    label: "거주 일수",
    uxKey: uxKeys.multiUnitUtilitySplitterI301BasisDays,
  },
] as const satisfies readonly SegmentOption<MoveoutBasis>[];

const DAY_RULE_OPTIONS = [
  {
    value: "actual",
    label: "당월 일수",
    uxKey: uxKeys.multiUnitUtilitySplitterI301DayruleActual,
  },
  {
    value: "fixed30",
    label: "30일 고정",
    uxKey: uxKeys.multiUnitUtilitySplitterI301DayruleFixed30,
  },
] as const satisfies readonly SegmentOption<DayRule>[];

function selectedUtilities(choice: MoveoutUtilityChoice): MoveoutUtility[] {
  return choice === "both" ? ["electric", "water"] : [choice];
}

// 날짜 칸 하나 아래에 둘 오류 문장. 꼴 오류는 틀린 그 칸에, 순서 오류는 퇴실일 칸에,
// 범위 오류는 일할 시작일 칸에 붙는다. 그 칸에 붙을 오류가 없으면 null
function dateErrorMessage(
  errors: MoveoutError[],
  field: MoveoutDateField,
): string | null {
  for (const error of errors) {
    if (error.kind === "date_format" && error.field === field) {
      return DATE_FORMAT_ERROR;
    }
    if (error.kind === "moveout_before_start" && field === "moveoutDate") {
      return MOVEOUT_BEFORE_START_ERROR;
    }
    if (error.kind === "start_too_early" && field === "startDate") {
      return START_TOO_EARLY_ERROR;
    }
  }
  return null;
}

// document.referrer 는 앱 안 이동에서 바뀌지 않는다. 그래서 검색 유입은 문서를 처음 연 주소가
// 퇴실 페이지이고 그 문서에서 아직 한 번도 세지 않았을 때만 본다
let landingChecked = false;

function isDocumentLanding(): boolean {
  if (landingChecked) return false;
  landingChecked = true;
  const [entry] = performance.getEntriesByType("navigation");
  if (entry === undefined) return true;
  return new URL(entry.name).pathname === window.location.pathname;
}

// 퇴실 입력은 이 컴포넌트 상태에만 둔다. 다른 화면에 다녀오면 빈 입력으로 다시 연다.
// pageUrl 은 빌드 때 정한 퇴실 페이지 주소다. 없으면 안내 문자에 지금 연 사이트 주소를 쓴다
export function MoveoutCalculator({ pageUrl }: { pageUrl: string | null }) {
  const id = useId();
  const [input, setInput] = useState<MoveoutInput>(emptyMoveoutInput);
  // 날짜 칸마다 값을 넣은 뒤 칸을 떠났는지. 꼴 오류는 떠난 칸에만 보이고, 값을 다시 고치면 떠날 때까지 숨긴다
  const [touched, setTouched] = useState<DateTouch>({
    moveoutDate: false,
    startDate: false,
  });
  const viewSentRef = useRef(false);
  const sentSpansRef = useRef(new Set<MoveoutSpan>());
  const twoMonthSentRef = useRef(false);
  const inputRef = useRef(input);
  const skipInputRef = useRef<MoveoutInput | null>(null);
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsent,
    () => undefined,
  );
  const granted = consent === "granted";

  const outcome = useMemo(
    () => calcMoveout(input, { touched }),
    [input, touched],
  );
  const errors =
    !outcome.ok && outcome.reason === "invalid" ? outcome.errors : [];
  const moveoutDateError = dateErrorMessage(errors, "moveoutDate");
  const startDateError = dateErrorMessage(errors, "startDate");
  const decreased = new Set(
    errors.flatMap((error) =>
      error.kind === "meter_decreased" ? [error.utility] : [],
    ),
  );
  const moveoutDateErrorId = `${id}-moveout-date-error`;
  const startDateErrorId = `${id}-start-date-error`;
  // 서버 렌더와 hydration 때는 입력이 비어 ok 가 아니라서 window 를 읽지 않는다
  const noticeText = outcome.ok
    ? buildMoveoutNotice(
        outcome.result,
        pageUrl ?? `${window.location.origin}${MOVEOUT_PATH}`,
      )
    : "";

  // 페이지 노출은 동의된 상태에서 한 번만 센다. 동의 전이면 동의하는 순간 따라잡는다
  useEffect(() => {
    function sendView() {
      if (viewSentRef.current) return;
      viewSentRef.current = true;
      track({ name: "moveout_view", params: {} });
      if (
        isDocumentLanding() &&
        isOrganicSearchLanding(document.referrer, window.location.search)
      ) {
        track({ name: "moveout_organic_view", params: {} });
      }
    }
    if (getConsent() === "granted") {
      sendView();
      return;
    }
    return onConsentChange((value) => {
      if (value === "granted") sendView();
    });
  }, []);

  // 매 커밋 뒤 최신 입력을 담는다. 동의 알림이 오는 사이에는 렌더가 끼지 않아 지금 화면의 입력이다
  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  // 다른 탭에서 동의한 순간의 입력으로는 계산 완료를 따라잡지 않는다. 동의 전에 한 계산은 분석에 쓰지 않는다.
  // 결과(outcome)는 칸을 떠나기만 해도 새로 만들어져서 값을 고칠 때만 바뀌는 입력 객체로 비교한다
  useEffect(
    () =>
      onConsentChange((value, origin) => {
        if (value === "granted" && origin === "other_tab") {
          skipInputRef.current = inputRef.current;
        }
      }),
    [],
  );

  // 퇴실 몫이 나오면 한 달·두 달마다 처음 한 번씩 센다. 동의 전에 나왔으면 동의하는 순간의 결과로 한 번 보낸다
  // 다른 탭 동의로 건너뛴 입력은 span 도 기록하지 않는다. 값을 고쳐 새 결과가 나오면 그때 보낸다
  useEffect(() => {
    if (!granted || !outcome.ok) return;
    if (input === skipInputRef.current) return;
    const span = moveoutSpan(outcome.result);
    if (sentSpansRef.current.has(span)) return;
    sentSpansRef.current.add(span);
    track({
      name: "moveout_calc_complete",
      params: moveoutCalcParams(input, outcome.result),
    });
    markMoveoutCalc();
    if (span === "two_month") {
      twoMonthSentRef.current = true;
      track({
        name: "moveout_calc_two_month",
        params: { utility: input.utility, day_rule: input.dayRule },
      });
    }
  }, [granted, outcome, input]);

  function update(patch: Partial<MoveoutInput>) {
    setInput((prev) => ({ ...prev, ...patch }));
  }

  function setDateTouched(field: MoveoutDateField, value: boolean) {
    setTouched((prev) =>
      prev[field] === value ? prev : { ...prev, [field]: value },
    );
  }

  function changeMoveoutDate(moveoutDate: string) {
    setDateTouched("moveoutDate", false);
    setInput((prev) => ({
      ...prev,
      moveoutDate,
      startDate: fillStartDate(prev.startDate, moveoutDate),
    }));
  }

  function changeStartDate(startDate: string) {
    setDateTouched("startDate", false);
    update({ startDate });
  }

  function changeMeter(
    utility: MoveoutUtility,
    field: keyof MeterInput,
    value: number | null,
  ) {
    setInput((prev) => ({
      ...prev,
      meter: {
        ...prev.meter,
        [utility]: { ...prev.meter[utility], [field]: value },
      },
    }));
  }

  function changeMonthShare(utility: MoveoutUtility, value: number | null) {
    setInput((prev) => ({
      ...prev,
      monthShare: { ...prev.monthShare, [utility]: value },
    }));
  }

  return (
    <>
      <section className="mt-6 flex flex-col gap-4 rounded-surface bg-raised p-4">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-name`} className={labelClass}>
            호실 이름
          </label>
          <input
            id={`${id}-name`}
            data-ux-key={uxKeys.multiUnitUtilitySplitterI301UnitName}
            type="text"
            maxLength={MAX_UNIT_NAME_LENGTH}
            autoComplete="off"
            value={input.unitName}
            placeholder="201호"
            onChange={(event) => update({ unitName: event.target.value })}
            className={`${fieldBaseClass} ${fieldBorderClass}`}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-moveout-date`} className={labelClass}>
            퇴실일
          </label>
          <input
            id={`${id}-moveout-date`}
            data-ux-key={uxKeys.multiUnitUtilitySplitterI301MoveoutDate}
            type="text"
            autoComplete="off"
            value={input.moveoutDate}
            placeholder="2026-12-10"
            aria-invalid={moveoutDateError !== null || undefined}
            aria-describedby={
              moveoutDateError !== null ? moveoutDateErrorId : undefined
            }
            onChange={(event) => changeMoveoutDate(event.target.value)}
            onBlur={() => setDateTouched("moveoutDate", true)}
            className={`${fieldBaseClass} ${
              moveoutDateError !== null ? errorBorderClass : fieldBorderClass
            }`}
          />
          {moveoutDateError !== null && (
            <MoveoutFieldError
              id={moveoutDateErrorId}
              uxKey={uxKeys.multiUnitUtilitySplitterI401MoveoutDateError}
              message={moveoutDateError}
            />
          )}
        </div>
        <Segmented
          label="공과금"
          options={UTILITY_OPTIONS}
          value={input.utility}
          onSelect={(utility) => update({ utility })}
        />
        <Segmented
          label="계산 방식"
          options={BASIS_OPTIONS}
          value={input.basis}
          onSelect={(basis) => update({ basis })}
        />
        {input.basis === "days" && (
          <>
            <div className="flex flex-col gap-1">
              <label htmlFor={`${id}-start-date`} className={labelClass}>
                일할 시작일
              </label>
              <input
                id={`${id}-start-date`}
                data-ux-key={uxKeys.multiUnitUtilitySplitterI301StartDate}
                type="text"
                autoComplete="off"
                value={input.startDate}
                placeholder="2026-12-01"
                aria-invalid={startDateError !== null || undefined}
                aria-describedby={
                  startDateError !== null ? startDateErrorId : undefined
                }
                onChange={(event) => changeStartDate(event.target.value)}
                onBlur={() => setDateTouched("startDate", true)}
                className={`${fieldBaseClass} ${
                  startDateError !== null ? errorBorderClass : fieldBorderClass
                }`}
              />
              {startDateError !== null && (
                <MoveoutFieldError
                  id={startDateErrorId}
                  uxKey={uxKeys.multiUnitUtilitySplitterI401StartDateError}
                  message={startDateError}
                />
              )}
            </div>
            <Segmented
              label="기준 일수"
              options={DAY_RULE_OPTIONS}
              value={input.dayRule}
              onSelect={(dayRule) => update({ dayRule })}
            />
          </>
        )}
      </section>

      <div className="mt-6 flex flex-col gap-6">
        {selectedUtilities(input.utility).map((utility) => (
          <MoveoutUtilityGroup
            key={utility}
            utility={utility}
            basis={input.basis}
            meter={input.meter[utility]}
            monthShare={input.monthShare[utility]}
            meterDecreased={decreased.has(utility)}
            onMeterChange={(field, value) => changeMeter(utility, field, value)}
            onMonthShareChange={(value) => changeMonthShare(utility, value)}
          />
        ))}
      </div>

      <div
        data-ux-key={uxKeys.multiUnitUtilitySplitterI301Result}
        aria-live="polite"
        className="mt-6 rounded-surface bg-raised p-4"
      >
        {outcome.ok ? (
          <MoveoutResultRows result={outcome.result} />
        ) : outcome.reason === "invalid" ? (
          <p
            data-ux-key={uxKeys.multiUnitUtilitySplitterI301ResultBlocked}
            className="text-body break-keep text-ink"
          >
            표시한 칸을 고치면 퇴실 몫이 나옵니다.
          </p>
        ) : (
          <p
            data-ux-key={uxKeys.multiUnitUtilitySplitterI301ResultEmpty}
            className="text-body break-keep text-ink-muted"
          >
            {RESULT_EMPTY[input.basis]}
          </p>
        )}
      </div>

      <MoveoutNoticePanel
        text={noticeText}
        onCopied={() => {
          track({ name: "moveout_notice_copy", params: moveoutParams(input) });
          // 이 페이지에서 두 달 결과를 한 번이라도 센 뒤의 복사면 지금 결과가 한 달이어도 함께 센다
          if (twoMonthSentRef.current) {
            track({
              name: "moveout_two_month_notice_copy",
              params: moveoutParams(input),
            });
          }
        }}
      />

      <BottomDock>
        <ConsentBanner dataNote={CONSENT_DATA_NOTE} />
      </BottomDock>
    </>
  );
}

// 왼쪽 라벨과 오른쪽 근거 글이 한 줄에 든 근거 줄
function BasisRow({
  uxKey,
  label,
  basis,
}: {
  uxKey: string;
  label: string;
  basis: string;
}) {
  return (
    <div
      data-ux-key={uxKey}
      className="flex items-baseline justify-between gap-3 text-label"
    >
      <span className="text-ink tabular-nums">{label}</span>
      <span className="text-right text-ink-muted tabular-nums">{basis}</span>
    </div>
  );
}

// 라벨과 금액 한 줄. 금액 요소에는 금액 글자만 둔다
function AmountRow({
  uxKey,
  label,
  amount,
}: {
  uxKey: string;
  label: string;
  amount: number;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-body font-medium break-keep">{label}</span>
      <span data-ux-key={uxKey} className="text-amount font-bold tabular-nums">
        {formatWon(amount)}
      </span>
    </div>
  );
}

function ShareBasisRows({ share }: { share: UtilityShare }) {
  if (share.kind === "meter") {
    const unit = utilityUnit(share.utility);
    return (
      <>
        <BasisRow
          uxKey={uxKeys.multiUnitUtilitySplitterI301ResultUnitPrice}
          label={`단가 ${formatWon(share.unitPriceWon)}/${unit}`}
          basis={`${formatWon(share.billTotal)} ÷ ${share.billUsage}${unit}`}
        />
        <BasisRow
          uxKey={uxKeys.multiUnitUtilitySplitterI301ResultUsage}
          label={`사용량 ${share.usage}${unit}(${share.prev}→${share.moveout})`}
          basis={`${share.usage} × ${formatWon(share.unitPriceWon)}`}
        />
      </>
    );
  }
  return (
    <>
      <BasisRow
        uxKey={uxKeys.multiUnitUtilitySplitterI301ResultDays}
        label={`거주 ${share.occupiedDays}일`}
        basis={`${share.startDate}~${share.moveoutDate}`}
      />
      <BasisRow
        uxKey={uxKeys.multiUnitUtilitySplitterI301ResultBasisDays}
        label={`기준 ${share.basisDays}일`}
        basis={`${formatWon(share.monthShare)} × ${share.occupiedDays}일 ÷ ${share.basisDays}일`}
      />
    </>
  );
}

// 두 달 계산의 달 구간 줄. 왼쪽에 구간 근거와 그 아래 계산식, 오른쪽에 구간 몫을 둔다
function SegmentRows({ share }: { share: DaysShare }) {
  return (
    <div className="flex flex-col divide-y divide-divider">
      {share.segments.map((segment) => (
        <div
          key={segment.month}
          data-ux-key={uxKeys.multiUnitUtilitySplitterI401SegmentRow}
          className="flex items-baseline justify-between gap-3 py-2 first:pt-0"
        >
          <div className="flex flex-col gap-0.5">
            <span
              data-ux-key={uxKeys.multiUnitUtilitySplitterI401SegmentBasis}
              className="text-label text-ink tabular-nums"
            >
              {segmentBasisLabel(segment)}
            </span>
            <span className="text-label text-ink-muted tabular-nums">
              {`${formatWon(share.monthShare)} × ${segment.days}일 ÷ ${segment.basisDays}일`}
            </span>
          </div>
          <span
            data-ux-key={uxKeys.multiUnitUtilitySplitterI401SegmentShare}
            className="text-body font-bold tabular-nums"
          >
            {formatWon(segment.amount)}
          </span>
        </div>
      ))}
    </div>
  );
}

// 30일 고정 상한이 걸린 몫 바로 위의 안내 문장. 틀린 값이 아니라 계산 규칙 안내라서 오류 색을 쓰지 않는다
function CapNote() {
  return (
    <p
      data-ux-key={uxKeys.multiUnitUtilitySplitterI401CapNote}
      className="flex gap-1.5 text-label break-keep text-ink"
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
        <path d="M10 9.25v4.5M10 6.25v.01" />
      </svg>
      <span>{FIXED30_CAP_NOTE}</span>
    </p>
  );
}

// 한 달이면 공과금마다 근거 줄 둘 아래에 몫을 둔다. 두 달이면 맨 위 거주 일수 줄 하나 아래에
// 공과금마다 달 구간 줄 둘과 몫을 둔다. 둘 다면 끝에 합계를 둔다
function MoveoutResultRows({ result }: { result: MoveoutResult }) {
  const namePrefix = result.unitName === "" ? "" : `${result.unitName} `;
  const hasBoth = result.shares.length > 1;
  const twoMonth = result.span === "two_month";
  const [firstShare] = result.shares;

  return (
    <div className="flex flex-col divide-y divide-divider">
      {twoMonth && firstShare.kind === "days" && (
        <div className="pb-3">
          <BasisRow
            uxKey={uxKeys.multiUnitUtilitySplitterI301ResultDays}
            label={`거주 ${firstShare.occupiedDays}일`}
            basis={`${firstShare.startDate}~${firstShare.moveoutDate}`}
          />
        </div>
      )}
      {result.shares.map((share) => (
        <div
          key={share.utility}
          className="flex flex-col gap-2 py-3 first:pt-0"
        >
          {share.kind === "days" && share.span === "two_month" ? (
            <SegmentRows share={share} />
          ) : (
            <ShareBasisRows share={share} />
          )}
          {share.kind === "days" && share.capped && <CapNote />}
          <AmountRow
            uxKey={uxKeys.multiUnitUtilitySplitterI301ResultShare}
            label={
              hasBoth
                ? `${UTILITY_LABEL[share.utility]} 몫`
                : twoMonth
                  ? `${namePrefix}퇴실 몫 합계`
                  : `${namePrefix}퇴실 몫`
            }
            amount={share.amount}
          />
        </div>
      ))}
      {hasBoth && (
        <div className="py-3">
          <AmountRow
            uxKey={uxKeys.multiUnitUtilitySplitterI301ResultTotal}
            label={`${namePrefix}퇴실 몫 합계`}
            amount={result.total}
          />
        </div>
      )}
      <p
        data-ux-key={uxKeys.multiUnitUtilitySplitterI301ReferenceNote}
        className="pt-3 text-label break-keep text-ink-muted"
      >
        {MOVEOUT_REFERENCE_NOTE}
      </p>
    </div>
  );
}

interface SegmentOption<T extends string> {
  value: T;
  label: string;
  uxKey: string;
}

// 정산 입력 화면의 분할 버튼과 같은 모양이다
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
