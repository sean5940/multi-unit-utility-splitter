// 4차 인수 시험이 함께 쓰는 기준 입력과 기대값.
// 구현 상수에 기대지 않으려고 lib 의 값을 가져오지 않고 시험 원문의 글자를 그대로 둔다.
import type { DaySegment, MoveoutInput } from "../../../lib/moveout";
import { DAYS_INPUT, MOVEOUT_NOTE_TEXT } from "./i3-base";

export {
  DAYS_INPUT,
  METER_INPUT,
  MOVEOUT_NOTE_TEXT,
  MOVEOUT_TITLE,
  attempt,
  daysNoticeLines,
} from "./i3-base";

export const MOVEOUT_CALC_KEY = "muus.moveout_calc.v1";

export const MONTH_SHARE_HINT_TEXT =
  "격월 고지서면 두 달 치 호실 몫의 절반을 넣어 주세요.";
export const DATE_FORMAT_ERROR_TEXT =
  "날짜 꼴이 맞지 않거나 달력에 없는 날짜입니다. 2026-12-10 같은 꼴로 달력에 있는 날짜를 넣어 주세요.";
export const MOVEOUT_BEFORE_START_TEXT =
  "퇴실일이 일할 시작일보다 앞섭니다. 일할 시작일과 같거나 그 뒤 날짜를 넣어 주세요.";
export const START_TOO_EARLY_TEXT =
  "일할 시작일이 너무 이릅니다. 퇴실일이 속한 달이나 그 앞 달의 날짜를 넣어 주세요.";
export const CAP_NOTE_TEXT =
  "30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다.";
export const MONTH_ERROR_TEXT =
  "정산 월이 비어 있어 파일로 내보내지 않았습니다. 정산 월을 넣고 다시 눌러 주세요.";
export const BLOCKED_TEXT = "표시한 칸을 고치면 퇴실 몫이 나옵니다.";

// 값 검산(손계산). 31,000×10÷30=10,333.33 → 10,333, ×10÷31=10,000, 합 20,333, 30일 고정 20,666.
// 31,000×31÷30=32,033.33 → 32,033 이고 한 달 몫 31,000 으로 묶인다.
// 5일 ÷31 은 5,000, 해 넘김 합 36,000. 수도 62,000 은 ×10÷30=20,666.67 → 20,666, ×10÷31=20,000, 합 40,666, 전기와 합쳐 60,999.

// 두 달 기준 입력: 일수 기준 입력에서 일할 시작일만 2026-11-21 로 바꾼 것
export const TWO_MONTH_INPUT: MoveoutInput = {
  ...DAYS_INPUT,
  startDate: "2026-11-21",
};

// 12월 1일부터 31일까지 거주. 30일 고정이면 한 달 몫 31,000원으로 묶인다
export const CAP_INPUT: MoveoutInput = {
  ...DAYS_INPUT,
  moveoutDate: "2026-12-31",
};

// 2026-12-01 부터 2027-01-05 까지 거주(해를 넘는 두 달)
export const CROSS_YEAR_INPUT: MoveoutInput = {
  ...DAYS_INPUT,
  moveoutDate: "2027-01-05",
};

// 두 달 기준 입력에 전기 한 달 몫 31,000원, 수도 62,000원을 넣은 전기·수도 둘 다 입력
export const BOTH_TWO_MONTH_INPUT: MoveoutInput = {
  ...TWO_MONTH_INPUT,
  utility: "both",
  monthShare: { electric: 31000, water: 62000 },
};

// 두 달 기준 입력('actual')의 안내 문자가 가져야 할 열 줄(순서 그대로)
export function twoMonthNoticeLines(pageUrl: string): string[] {
  return [
    "102호 퇴실 공과금 정산 안내",
    "일할 시작일 2026-11-21",
    "퇴실일 2026-12-10",
    "수도 거주 일수 기준(당월 일수)",
    "한 달 몫 31,000원, 거주 20일(2026-11-21~2026-12-10)",
    "11월 10일 ÷ 30일 10,333원",
    "12월 10일 ÷ 31일 10,000원",
    "퇴실 몫 합계 20,333원",
    MOVEOUT_NOTE_TEXT,
    `계산한 곳 ${pageUrl}`,
  ];
}

// 30일 고정 상한 입력의 안내 문자가 가져야 할 여덟 줄(순서 그대로)
export function capNoticeLines(pageUrl: string): string[] {
  return [
    "102호 퇴실 공과금 정산 안내",
    "퇴실일 2026-12-31",
    "수도 거주 일수 기준(30일 고정)",
    "한 달 몫 31,000원, 거주 31일(2026-12-01~2026-12-31), 기준 30일",
    "퇴실 몫 31,000원",
    CAP_NOTE_TEXT,
    MOVEOUT_NOTE_TEXT,
    `계산한 곳 ${pageUrl}`,
  ];
}

// 일수 기준 첫 공과금의 구간 목록. 결과가 ok 가 아니거나 일수 기준이 아니면 빈 배열
// (결과 쪽 단언이 먼저 지게 하려고 여기서는 단언하지 않는다)
export function segmentsOf(outcome: unknown): DaySegment[] {
  if (typeof outcome !== "object" || outcome === null) return [];
  const { ok, result } = outcome as {
    ok?: boolean;
    result?: { shares?: Array<{ kind?: string; segments?: DaySegment[] }> };
  };
  if (ok !== true) return [];
  const share = result?.shares?.[0];
  return share?.kind === "days" ? (share.segments ?? []) : [];
}
