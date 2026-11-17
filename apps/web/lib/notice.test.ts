// @vitest-environment jsdom
import { beforeEach, describe, expect, test } from "vitest";
import { FIRST_NOTICE_STORAGE_KEY } from "./analytics";
import { buildNoticeText, recordNoticeGenerate } from "./notice";
import type { Method, SettlementInput, SplitResult } from "./split";

function input(method: Method, names: string[]): SettlementInput {
  return {
    month: "2026-11",
    utility: "electric",
    billTotal: 100000,
    billUsage: method === "common_split" ? 600 : null,
    method,
    units: names.map((name) => ({ name, prev: 10000, curr: 11234 })),
  };
}

function result(overrides: Partial<SplitResult> = {}): SplitResult {
  return {
    units: [
      {
        name: "101호",
        prev: 10000,
        curr: 11234,
        usage: 1234,
        ratioPct: 66.7,
        commonShare: 0,
        remainder: 0,
        amount: 66667,
      },
      {
        name: "102호",
        prev: 5000,
        curr: 5617,
        usage: 617,
        ratioPct: 33.3,
        commonShare: 0,
        remainder: 1,
        amount: 33334,
      },
    ],
    usageSum: 1851,
    commonUsage: null,
    commonAmount: null,
    commonPerUnit: null,
    total: 100001,
    ...overrides,
  };
}

describe("안내문 본문", () => {
  test("비례 배분 호실은 정해진 줄 순서로 나오고 눈금에는 쉼표가 없고 사용량에는 있다", () => {
    const text = buildNoticeText(
      input("proportional", ["101호", "102호"]),
      result(),
      0,
    );

    expect(text).toBe(
      [
        "101호 2026년 11월 전기 요금 안내",
        "지난달 눈금 10000",
        "이번 달 눈금 11234",
        "사용량 1,234 (호실 사용량 합 1,851 중 66.7%)",
        "배분 방식: 사용량 비례",
        "부담액 66,667원",
        "사설 계량기 눈금으로 나눈 참고 금액입니다.",
      ].join("\n"),
    );
  });

  test("공용분 분리 호실에는 공용분 줄이 있고 비례 배분 호실에는 없다", () => {
    const common = buildNoticeText(
      input("common_split", ["101호", "102호"]),
      result({ commonUsage: 400, commonAmount: 20000, commonPerUnit: 10000 }),
      0,
    );
    const proportional = buildNoticeText(
      input("proportional", ["101호", "102호"]),
      result(),
      0,
    );

    expect(common).toContain("배분 방식: 공용분 분리");
    expect(common).toContain(
      "공용분 10,000원 포함(공용 사용량 400, 공용분 20,000원을 2호실이 똑같이 나눔)",
    );
    expect(proportional).not.toContain("공용분");
  });

  test("원 단위 나머지를 받은 호실에만 나머지 안내 줄이 나온다", () => {
    const received = buildNoticeText(
      input("proportional", ["101호", "102호"]),
      result(),
      1,
    );
    const notReceived = buildNoticeText(
      input("proportional", ["101호", "102호"]),
      result(),
      0,
    );

    expect(received).toContain(
      "원 단위 아래를 버려 남은 1원을 사용량이 가장 많은 이 호실에 더했습니다.",
    );
    expect(notReceived).not.toContain("원 단위 아래를 버려");
  });

  test("호실 이름이 비어 있으면 첫 줄에 순번으로 된 호실 이름이 나온다", () => {
    const blank = result();
    blank.units[1].name = "";

    const text = buildNoticeText(
      input("proportional", ["101호", ""]),
      blank,
      1,
    );

    expect(text.split("\n")[0]).toBe("2번째 호실 2026년 11월 전기 요금 안내");
  });

  test("결과에 없는 호실 번호를 넘기면 빈 문자열을 돌려준다", () => {
    const text = buildNoticeText(
      input("proportional", ["101호", "102호"]),
      result(),
      2,
    );

    expect(text).toBe("");
  });
});

describe("첫 안내문 시각 기록", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("두 번 불러도 처음 불렀을 때의 시각이 그대로 남는다", () => {
    const first = new Date("2026-11-01T09:00:00.000Z");
    const second = new Date("2026-11-20T09:00:00.000Z");

    recordNoticeGenerate("sms", 3, first);
    recordNoticeGenerate("pdf", 3, second);

    expect(localStorage.getItem(FIRST_NOTICE_STORAGE_KEY)).toBe(
      "2026-11-01T09:00:00.000Z",
    );
  });

  test("저장된 값이 날짜가 아니면 이번 시각으로 다시 쓴다", () => {
    localStorage.setItem(FIRST_NOTICE_STORAGE_KEY, "not-a-date");

    recordNoticeGenerate("sms", 3, new Date("2026-11-20T09:00:00.000Z"));

    expect(localStorage.getItem(FIRST_NOTICE_STORAGE_KEY)).toBe(
      "2026-11-20T09:00:00.000Z",
    );
  });
});
