// 2차 인수 시험이 함께 쓰는 기준 입력과 기대값.
// 구현 상수에 기대지 않으려고 lib 의 값을 가져오지 않고 시험 원문의 글자를 그대로 둔다.
import type { SettlementInput } from "../../../lib/split";

// 기준 입력: 11월 전기 90,000원, 세 호실 사용량 100·150·200, 사용량 비례
export const BASE_INPUT: SettlementInput = {
  month: "2026-11",
  utility: "electric",
  billTotal: 90000,
  billUsage: null,
  method: "proportional",
  units: [
    { name: "101호", prev: 1000, curr: 1100 },
    { name: "102호", prev: 1000, curr: 1150 },
    { name: "201호", prev: 1000, curr: 1200 },
  ],
};

export const REFERENCE_NOTE_TEXT = "사설 계량기 눈금으로 나눈 참고 금액입니다.";

// 기준 입력의 호실별 기대값(호실 순서는 BASE_INPUT.units 와 같다)
export const BASE_EXPECTED = {
  units: [
    {
      name: "101호",
      curr: 1100,
      usage: 100,
      ratio: "22.2%",
      amount: "20,000원",
    },
    {
      name: "102호",
      curr: 1150,
      usage: 150,
      ratio: "33.3%",
      amount: "30,000원",
    },
    {
      name: "201호",
      curr: 1200,
      usage: 200,
      ratio: "44.4%",
      amount: "40,000원",
    },
  ],
  usageSum: 450,
  total: "90,000원",
} as const;

// 호실마다 안내문이 가져야 할 아홉 줄(순서 그대로)
export const BASE_NOTICE_LINES: string[][] = BASE_EXPECTED.units.map((unit) => [
  `${unit.name} 전기 요금 안내`,
  "정산 월 2026-11",
  "지난달 눈금 1000",
  `이번 달 눈금 ${unit.curr}`,
  `사용량 ${unit.usage}`,
  `배분 비율 ${unit.ratio}(호실 사용량 합 ${BASE_EXPECTED.usageSum} 기준)`,
  "배분 방식 사용량 비례",
  `부담액 ${unit.amount}`,
  REFERENCE_NOTE_TEXT,
]);

// 구현이 던져도 시험이 예외가 아니라 단언 실패로 지게 하려고 예외를 값으로 바꾼다
export function attempt<T>(fn: () => T): T | { threw: string } {
  try {
    return fn();
  } catch (error) {
    return { threw: String(error) };
  }
}

export async function attemptAsync<T>(
  fn: () => Promise<T>,
): Promise<T | { threw: string }> {
  try {
    return await fn();
  } catch (error) {
    return { threw: String(error) };
  }
}
