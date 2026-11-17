import { describe, expect, test } from "vitest";
import {
  calcMoveout,
  emptyMoveoutInput,
  type MoveoutInput,
  type MoveoutResult,
} from "./moveout";
import {
  MOVEOUT_REFERENCE_NOTE,
  buildMoveoutNotice,
  moveoutPageUrl,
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
      "201호 퇴실 몫 합계 15,000원",
      MOVEOUT_REFERENCE_NOTE,
      `계산한 곳 ${PAGE_URL}`,
    ]);
    expect(lines).not.toContain("퇴실 몫 12,000원");
  });

  test("호실 이름이 비어 있으면 첫 줄과 합계 줄이 앞 공백 없이 시작한다", () => {
    const single = noticeLines(meterInput({ unitName: "" }));
    const both = noticeLines(
      meterInput({
        unitName: "",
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

    expect(single[0]).toBe("퇴실 공과금 정산 안내");
    expect(both[both.length - 3]).toBe("퇴실 몫 합계 15,000원");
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
