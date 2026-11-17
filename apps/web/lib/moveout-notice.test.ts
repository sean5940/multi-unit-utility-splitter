import { describe, expect, test } from "vitest";
import {
  calcMoveout,
  emptyMoveoutInput,
  type MoveoutInput,
  type MoveoutResult,
} from "./moveout";
import {
  FIXED30_CAP_NOTE,
  MOVEOUT_REFERENCE_NOTE,
  buildMoveoutNotice,
  moveoutPageUrl,
  segmentBasisLabel,
} from "./moveout-notice";

const PAGE_URL = "https://example.test/moveout";

// 전기 눈금 기준: 고지서 90,000원·450kWh, 지난 눈금 1100, 퇴실일 눈금 1160
function meterInput(overrides: Partial<MoveoutInput> = {}): MoveoutInput {
  const empty = emptyMoveoutInput();
  return {
    ...empty,
    unitName: "201호",
    moveoutDate: "2026-12-10",
    meter: {
      electric: { billTotal: 90000, billUsage: 450, prev: 1100, moveout: 1160 },
      water: empty.meter.water,
    },
    ...overrides,
  };
}

// 수도 거주 일수 기준: 한 달 몫 31,000원, 12월 1일부터 10일까지
function daysInput(overrides: Partial<MoveoutInput> = {}): MoveoutInput {
  return {
    ...emptyMoveoutInput(),
    unitName: "102호",
    moveoutDate: "2026-12-10",
    utility: "water",
    basis: "days",
    startDate: "2026-12-01",
    monthShare: { electric: null, water: 31000 },
    ...overrides,
  };
}

function resultOf(input: MoveoutInput): MoveoutResult {
  const outcome = calcMoveout(input);
  if (!outcome.ok) throw new Error("시험 입력이 계산 결과를 내지 못했다");
  return outcome.result;
}

function noticeLines(input: MoveoutInput): string[] {
  return buildMoveoutNotice(resultOf(input), PAGE_URL).split("\n");
}

describe("퇴실 정산 안내 문자", () => {
  test("눈금 기준 입력은 근거 줄과 퇴실 몫을 여덟 줄로 적고 개행으로 끝나지 않는다", () => {
    const text = buildMoveoutNotice(resultOf(meterInput()), PAGE_URL);

    expect(text.split("\n")).toEqual([
      "201호 퇴실 공과금 정산 안내",
      "퇴실일 2026-12-10",
      "전기 눈금 기준",
      "지난 고지서 90,000원·450kWh, 단가 200원/kWh",
      "눈금 1100→1160, 사용량 60kWh",
      "퇴실 몫 12,000원",
      MOVEOUT_REFERENCE_NOTE,
      `계산한 곳 ${PAGE_URL}`,
    ]);
    expect(text.endsWith("\n")).toBe(false);
  });

  test("당월 일수 기준 입력은 기준 31일과 당월 일수 라벨로 일곱 줄을 적는다", () => {
    expect(noticeLines(daysInput())).toEqual([
      "102호 퇴실 공과금 정산 안내",
      "퇴실일 2026-12-10",
      "수도 거주 일수 기준(당월 일수)",
      "한 달 몫 31,000원, 거주 10일(2026-12-01~2026-12-10), 기준 31일",
      "퇴실 몫 10,000원",
      MOVEOUT_REFERENCE_NOTE,
      `계산한 곳 ${PAGE_URL}`,
    ]);
  });

  test("30일 고정 기준 입력은 30일 고정 라벨과 기준 30일로 적는다", () => {
    const lines = noticeLines(daysInput({ dayRule: "fixed30" }));

    expect(lines[2]).toBe("수도 거주 일수 기준(30일 고정)");
    expect(lines[3]).toBe(
      "한 달 몫 31,000원, 거주 10일(2026-12-01~2026-12-10), 기준 30일",
    );
    expect(lines[4]).toBe("퇴실 몫 10,333원");
  });

  test("공과금 둘 다는 블록마다 몫 줄을 잇고 합계 줄로 끝내며 퇴실 몫 단독 줄은 없다", () => {
    const lines = noticeLines(
      meterInput({
        utility: "both",
        meter: {
          electric: {
            billTotal: 90000,
            billUsage: 450,
            prev: 1100,
            moveout: 1160,
          },
          water: { billTotal: 60000, billUsage: 120, prev: 300, moveout: 306 },
        },
      }),
    );

    expect(lines).toEqual([
      "201호 퇴실 공과금 정산 안내",
      "퇴실일 2026-12-10",
      "전기 눈금 기준",
      "지난 고지서 90,000원·450kWh, 단가 200원/kWh",
      "눈금 1100→1160, 사용량 60kWh",
      "전기 몫 12,000원",
      "수도 눈금 기준",
      "지난 고지서 60,000원·120m³, 단가 500원/m³",
      "눈금 300→306, 사용량 6m³",
      "수도 몫 3,000원",
      "퇴실 몫 합계 15,000원",
      MOVEOUT_REFERENCE_NOTE,
      `계산한 곳 ${PAGE_URL}`,
    ]);
    expect(lines).not.toContain("퇴실 몫 12,000원");
  });

  test("호실 이름이 비어 있으면 첫 줄이 앞 공백 없이 시작한다", () => {
    const single = noticeLines(meterInput({ unitName: "" }));

    expect(single[0]).toBe("퇴실 공과금 정산 안내");
  });

  test("금액은 천 단위 쉼표로 적고 눈금과 고지서 사용량은 쉼표 없이 적는다", () => {
    const lines = noticeLines(
      meterInput({
        meter: {
          electric: {
            billTotal: 1234567,
            billUsage: 12345,
            prev: 10000,
            moveout: 12345,
          },
          water: emptyMoveoutInput().meter.water,
        },
      }),
    );

    expect(lines[3]).toBe("지난 고지서 1,234,567원·12345kWh, 단가 100원/kWh");
    expect(lines[4]).toBe("눈금 10000→12345, 사용량 2345kWh");
    expect(lines[5]).toBe("퇴실 몫 234,512원");
  });
});

describe("퇴실 정산 안내 문자의 두 달 구간", () => {
  test("당월 일수로 두 달에 걸친 거주는 일할 시작일 줄과 달마다 구간 줄을 적고 합계 줄로 끝낸다", () => {
    const lines = noticeLines(
      daysInput({ moveoutDate: "2026-12-10", startDate: "2026-11-21" }),
    );

    expect(lines).toEqual([
      "102호 퇴실 공과금 정산 안내",
      "일할 시작일 2026-11-21",
      "퇴실일 2026-12-10",
      "수도 거주 일수 기준(당월 일수)",
      "한 달 몫 31,000원, 거주 20일(2026-11-21~2026-12-10)",
      "11월 10일 ÷ 30일 10,333원",
      "12월 10일 ÷ 31일 10,000원",
      "퇴실 몫 합계 20,333원",
      MOVEOUT_REFERENCE_NOTE,
      `계산한 곳 ${PAGE_URL}`,
    ]);
  });

  test("30일 고정으로 두 달에 걸친 거주는 구간마다 기준 30일로 나눈 금액을 적는다", () => {
    const lines = noticeLines(
      daysInput({
        moveoutDate: "2026-12-10",
        startDate: "2026-11-21",
        dayRule: "fixed30",
      }),
    );

    expect(lines.slice(3, 8)).toEqual([
      "수도 거주 일수 기준(30일 고정)",
      "한 달 몫 31,000원, 거주 20일(2026-11-21~2026-12-10)",
      "11월 10일 ÷ 30일 10,333원",
      "12월 10일 ÷ 30일 10,333원",
      "퇴실 몫 합계 20,666원",
    ]);
  });

  test("공과금 둘 다 두 달에 걸치면 일할 시작일 줄은 한 번이고 공과금 블록마다 구간 줄과 몫 줄이 이어진다", () => {
    const lines = noticeLines(
      daysInput({
        utility: "both",
        moveoutDate: "2026-12-10",
        startDate: "2026-11-21",
        monthShare: { electric: 31000, water: 62000 },
      }),
    );

    expect(lines).toEqual([
      "102호 퇴실 공과금 정산 안내",
      "일할 시작일 2026-11-21",
      "퇴실일 2026-12-10",
      "전기 거주 일수 기준(당월 일수)",
      "한 달 몫 31,000원, 거주 20일(2026-11-21~2026-12-10)",
      "11월 10일 ÷ 30일 10,333원",
      "12월 10일 ÷ 31일 10,000원",
      "전기 몫 20,333원",
      "수도 거주 일수 기준(당월 일수)",
      "한 달 몫 62,000원, 거주 20일(2026-11-21~2026-12-10)",
      "11월 10일 ÷ 30일 20,666원",
      "12월 10일 ÷ 31일 20,000원",
      "수도 몫 40,666원",
      "퇴실 몫 합계 60,999원",
      MOVEOUT_REFERENCE_NOTE,
      `계산한 곳 ${PAGE_URL}`,
    ]);
    expect(lines).not.toContain("퇴실 몫 20,333원");
  });

  test("앞 달 31일에서 이어진 두 달 거주는 앞 구간만 한 달 몫으로 묶고 합계 줄 뒤에 상한 줄을 적는다", () => {
    const lines = noticeLines(
      daysInput({
        moveoutDate: "2026-11-10",
        startDate: "2026-10-01",
        dayRule: "fixed30",
      }),
    );

    expect(lines.slice(1)).toEqual([
      "일할 시작일 2026-10-01",
      "퇴실일 2026-11-10",
      "수도 거주 일수 기준(30일 고정)",
      "한 달 몫 31,000원, 거주 41일(2026-10-01~2026-11-10)",
      "10월 31일 ÷ 30일 31,000원",
      "11월 10일 ÷ 30일 10,333원",
      "퇴실 몫 합계 41,333원",
      FIXED30_CAP_NOTE,
      MOVEOUT_REFERENCE_NOTE,
      `계산한 곳 ${PAGE_URL}`,
    ]);
  });
});

describe("퇴실 정산 안내 문자의 30일 고정 상한", () => {
  test("30일 고정에서 31일을 거주하면 한 달 몫으로 묶은 퇴실 몫 줄 뒤에 상한 줄을 적는다", () => {
    expect(
      noticeLines(
        daysInput({
          moveoutDate: "2026-12-31",
          startDate: "2026-12-01",
          dayRule: "fixed30",
        }),
      ),
    ).toEqual([
      "102호 퇴실 공과금 정산 안내",
      "퇴실일 2026-12-31",
      "수도 거주 일수 기준(30일 고정)",
      "한 달 몫 31,000원, 거주 31일(2026-12-01~2026-12-31), 기준 30일",
      "퇴실 몫 31,000원",
      FIXED30_CAP_NOTE,
      MOVEOUT_REFERENCE_NOTE,
      `계산한 곳 ${PAGE_URL}`,
    ]);
  });

  test("공과금 둘 다 상한이 걸려도 상한 줄은 한 번만 적는다", () => {
    const lines = noticeLines(
      daysInput({
        utility: "both",
        moveoutDate: "2026-12-31",
        startDate: "2026-12-01",
        dayRule: "fixed30",
        monthShare: { electric: 31000, water: 62000 },
      }),
    );

    expect(lines.filter((line) => line === FIXED30_CAP_NOTE)).toHaveLength(1);
    expect(lines).toContain("퇴실 몫 합계 93,000원");
  });

  test("30일 고정에서 정확히 30일을 거주하면 상한 줄도 일할 시작일 줄도 없다", () => {
    expect(
      noticeLines(
        daysInput({
          moveoutDate: "2026-11-30",
          startDate: "2026-11-01",
          dayRule: "fixed30",
        }),
      ),
    ).toEqual([
      "102호 퇴실 공과금 정산 안내",
      "퇴실일 2026-11-30",
      "수도 거주 일수 기준(30일 고정)",
      "한 달 몫 31,000원, 거주 30일(2026-11-01~2026-11-30), 기준 30일",
      "퇴실 몫 31,000원",
      MOVEOUT_REFERENCE_NOTE,
      `계산한 곳 ${PAGE_URL}`,
    ]);
  });
});

describe("구간 근거 글", () => {
  test.each([
    ["앞 달이 30일인 구간", "2026-11-21", "2026-12-10", 0, "11월 10일 ÷ 30일"],
    [
      "퇴실 달이 31일인 구간",
      "2026-11-21",
      "2026-12-10",
      1,
      "12월 10일 ÷ 31일",
    ],
    ["해를 넘긴 퇴실 달 구간", "2026-12-28", "2027-01-05", 1, "1월 5일 ÷ 31일"],
    ["윤년 2월 구간", "2028-02-20", "2028-03-05", 0, "2월 10일 ÷ 29일"],
  ])(
    "%s 은 달 일수 ÷ 기준 일수 꼴로 적는다",
    (_title, start, end, index, label) => {
      const result = resultOf(
        daysInput({ moveoutDate: end, startDate: start }),
      );
      const share = result.shares[0];
      if (share.kind !== "days") throw new Error("거주 일수 몫이어야 한다");

      expect(segmentBasisLabel(share.segments[index])).toBe(label);
    },
  );
});

describe("퇴실 페이지 주소", () => {
  test("운영 주소에 /moveout 을 붙인다", () => {
    expect(moveoutPageUrl("https://hosil-utility-split.web.app")).toBe(
      "https://hosil-utility-split.web.app/moveout",
    );
  });

  test("주소가 없거나 빈 문자열이거나 주소 꼴이 아니면 null 이다", () => {
    expect(moveoutPageUrl(undefined)).toBeNull();
    expect(moveoutPageUrl("")).toBeNull();
    expect(moveoutPageUrl("not a url")).toBeNull();
  });
});
