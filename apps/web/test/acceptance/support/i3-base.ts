// 3차 인수 시험이 함께 쓰는 기준 입력과 기대값.
// 구현 상수에 기대지 않으려고 lib 의 값을 가져오지 않고 시험 원문의 글자를 그대로 둔다.
import type { MoveoutInput } from "../../../lib/moveout";

export const MOVEOUT_TITLE = "퇴실 공과금 일할 계산기";
export const MOVEOUT_NOTE_TEXT =
  "사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다.";
export const MOVEOUT_REF_KEY = "muus.moveout_ref.v1";

const EMPTY_METER = {
  billTotal: null,
  billUsage: null,
  prev: null,
  moveout: null,
};

// 눈금 기준 입력: 201호, 전기 90,000원 450kWh, 눈금 1100 에서 1160
export const METER_INPUT: MoveoutInput = {
  unitName: "201호",
  moveoutDate: "2026-12-10",
  utility: "electric",
  basis: "meter",
  startDate: "",
  dayRule: "actual",
  meter: {
    electric: { billTotal: 90000, billUsage: 450, prev: 1100, moveout: 1160 },
    water: { ...EMPTY_METER },
  },
  monthShare: { electric: null, water: null },
};

// 일수 기준 입력: 102호, 수도 한 달 몫 31,000원, 12월 1일부터 10일까지 거주
export const DAYS_INPUT: MoveoutInput = {
  unitName: "102호",
  moveoutDate: "2026-12-10",
  utility: "water",
  basis: "days",
  startDate: "2026-12-01",
  dayRule: "actual",
  meter: {
    electric: { ...EMPTY_METER },
    water: { ...EMPTY_METER },
  },
  monthShare: { electric: null, water: 31000 },
};

// 눈금 기준 입력에 수도 60,000원 120m³, 눈금 300 에서 306 을 더한 전기·수도 둘 다 입력
export const BOTH_INPUT: MoveoutInput = {
  ...METER_INPUT,
  utility: "both",
  meter: {
    electric: METER_INPUT.meter.electric,
    water: { billTotal: 60000, billUsage: 120, prev: 300, moveout: 306 },
  },
};

// 눈금 기준 안내 문자가 가져야 할 여덟 줄(순서 그대로)
export function meterNoticeLines(pageUrl: string): string[] {
  return [
    "201호 퇴실 공과금 정산 안내",
    "퇴실일 2026-12-10",
    "전기 눈금 기준",
    "지난 고지서 90,000원·450kWh, 단가 200원/kWh",
    "눈금 1100→1160, 사용량 60kWh",
    "퇴실 몫 12,000원",
    MOVEOUT_NOTE_TEXT,
    `계산한 곳 ${pageUrl}`,
  ];
}

// 일수 기준 안내 문자가 가져야 할 여덟 줄(순서 그대로)
export function daysNoticeLines(
  pageUrl: string,
  dayRule: "actual" | "fixed30",
): string[] {
  const fixed = dayRule === "fixed30";
  return [
    "102호 퇴실 공과금 정산 안내",
    "퇴실일 2026-12-10",
    fixed ? "수도 거주 일수 기준(30일 고정)" : "수도 거주 일수 기준(당월 일수)",
    `한 달 몫 31,000원, 거주 10일(2026-12-01~2026-12-10), 기준 ${fixed ? 30 : 31}일`,
    fixed ? "퇴실 몫 10,333원" : "퇴실 몫 10,000원",
    MOVEOUT_NOTE_TEXT,
    `계산한 곳 ${pageUrl}`,
  ];
}

// 구현이 던져도 시험이 예외가 아니라 단언 실패로 지게 하려고 예외를 값으로 바꾼다
export function attempt<T>(fn: () => T): T | { threw: string } {
  try {
    return fn();
  } catch (error) {
    return { threw: String(error) };
  }
}
