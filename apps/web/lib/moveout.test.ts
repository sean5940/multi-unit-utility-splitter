import { describe, expect, test } from "vitest";
import {
  calcMoveout,
  daysInMonth,
  emptyMoveoutInput,
  fillStartDate,
  firstDayOfMonth,
  isIsoDate,
  monthSegments,
  moveoutSpan,
  occupiedDays,
  parseCount,
  prevMonthStart,
  utilityUnit,
  type MoveoutInput,
} from "./moveout";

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

function waterMeter(prev: number, moveout: number) {
  return { billTotal: 60000, billUsage: 120, prev, moveout };
}

describe("눈금 기준 몫", () => {
  test("눈금이 60 늘었으면 단가 200원과 사용량 60 으로 12,000원이 나온다", () => {
    const outcome = calcMoveout(meterInput());

    expect(outcome).toMatchObject({
      ok: true,
      result: {
        unitName: "201호",
        moveoutDate: "2026-12-10",
        basis: "meter",
        dayRule: null,
        total: 12000,
      },
    });
    expect(outcome.ok && outcome.result.shares).toEqual([
      {
        kind: "meter",
        utility: "electric",
        billTotal: 90000,
        billUsage: 450,
        unitPriceWon: 200,
        prev: 1100,
        moveout: 1160,
        usage: 60,
        amount: 12000,
      },
    ]);
  });

  test("단가가 나누어떨어지지 않아도 몫은 단가를 먼저 버리지 않은 정확한 비례다", () => {
    const outcome = calcMoveout(
      meterInput({
        meter: {
          electric: { billTotal: 10000, billUsage: 3, prev: 0, moveout: 3 },
          water: emptyMoveoutInput().meter.water,
        },
      }),
    );

    expect(outcome.ok && outcome.result.shares[0]).toMatchObject({
      unitPriceWon: 3333,
      amount: 10000,
    });
  });

  test("몫이 원 단위로 떨어지지 않으면 원 단위 아래를 버린다", () => {
    const outcome = calcMoveout(
      meterInput({
        meter: {
          electric: { billTotal: 1000, billUsage: 3, prev: 0, moveout: 2 },
          water: emptyMoveoutInput().meter.water,
        },
      }),
    );

    expect(outcome.ok && outcome.result.total).toBe(666);
  });

  test("퇴실일 눈금이 지난 정산 눈금과 같으면 사용량 0 으로 몫 0원이다", () => {
    const outcome = calcMoveout(
      meterInput({
        meter: {
          electric: {
            billTotal: 90000,
            billUsage: 450,
            prev: 1100,
            moveout: 1100,
          },
          water: emptyMoveoutInput().meter.water,
        },
      }),
    );

    expect(outcome.ok && outcome.result.shares[0]).toMatchObject({
      usage: 0,
      amount: 0,
    });
  });
});

describe("거주 일수 기준 몫", () => {
  test("당월 일수 기준이면 31일 달 10일 거주가 10,000원이다", () => {
    const outcome = calcMoveout(daysInput());

    expect(outcome).toMatchObject({
      ok: true,
      result: { basis: "days", dayRule: "actual", total: 10000 },
    });
    expect(outcome.ok && outcome.result.shares[0]).toMatchObject({
      kind: "days",
      utility: "water",
      monthShare: 31000,
      startDate: "2026-12-01",
      moveoutDate: "2026-12-10",
      occupiedDays: 10,
      basisDays: 31,
      amount: 10000,
    });
  });

  test("30일 고정 기준이면 같은 입력이 10,333원이다", () => {
    const outcome = calcMoveout(daysInput({ dayRule: "fixed30" }));

    expect(outcome.ok && outcome.result.dayRule).toBe("fixed30");
    expect(outcome.ok && outcome.result.shares[0]).toMatchObject({
      basisDays: 30,
      amount: 10333,
    });
  });

  test("2월 퇴실이면 기준 일수가 28일이라 한 달 몫 28,000원의 10일 거주가 10,000원이다", () => {
    const outcome = calcMoveout(
      daysInput({
        startDate: "2027-02-01",
        moveoutDate: "2027-02-10",
        monthShare: { electric: null, water: 28000 },
      }),
    );

    expect(outcome.ok && outcome.result.shares[0]).toMatchObject({
      basisDays: 28,
      occupiedDays: 10,
      amount: 10000,
    });
  });

  test("퇴실일이 일할 시작일과 같으면 하루 거주로 계산한다", () => {
    const outcome = calcMoveout(
      daysInput({ startDate: "2026-12-10", moveoutDate: "2026-12-10" }),
    );

    expect(outcome.ok && outcome.result.shares[0]).toMatchObject({
      occupiedDays: 1,
      amount: 1000,
    });
  });
});

describe("공과금 둘 다", () => {
  test("전기, 수도 순서로 몫을 내고 합계는 두 몫의 합이다", () => {
    const outcome = calcMoveout(
      meterInput({
        utility: "both",
        meter: {
          electric: meterInput().meter.electric,
          water: waterMeter(300, 306),
        },
      }),
    );

    expect(outcome.ok && outcome.result.shares.map((s) => s.utility)).toEqual([
      "electric",
      "water",
    ]);
    expect(outcome.ok && outcome.result.shares.map((s) => s.amount)).toEqual([
      12000, 3000,
    ]);
    expect(outcome.ok && outcome.result.total).toBe(15000);
  });
});

describe("눈금 오류", () => {
  test("퇴실일 눈금이 지난 정산 눈금보다 작으면 meter_decreased 로 막는다", () => {
    const outcome = calcMoveout(
      meterInput({
        meter: {
          electric: {
            billTotal: 90000,
            billUsage: 450,
            prev: 1100,
            moveout: 1090,
          },
          water: emptyMoveoutInput().meter.water,
        },
      }),
    );

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "meter_decreased", utility: "electric" }],
    });
  });

  test("둘 다 방식에서 수도 눈금만 줄었으면 수도 오류만 낸다", () => {
    const outcome = calcMoveout(
      meterInput({
        utility: "both",
        meter: {
          electric: meterInput().meter.electric,
          water: waterMeter(300, 290),
        },
      }),
    );

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "meter_decreased", utility: "water" }],
    });
  });

  test("둘 다 방식에서 전기와 수도 눈금이 모두 줄었으면 전기, 수도 순서로 오류를 낸다", () => {
    const outcome = calcMoveout(
      meterInput({
        utility: "both",
        meter: {
          electric: {
            billTotal: 90000,
            billUsage: 450,
            prev: 1100,
            moveout: 1090,
          },
          water: waterMeter(300, 290),
        },
      }),
    );

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [
        { kind: "meter_decreased", utility: "electric" },
        { kind: "meter_decreased", utility: "water" },
      ],
    });
  });

  test("눈금 네 칸이 다 차지 않은 공과금은 눈금이 작아 보여도 오류 없이 빈 입력으로 본다", () => {
    const outcome = calcMoveout(
      meterInput({
        meter: {
          electric: {
            billTotal: null,
            billUsage: 450,
            prev: 1100,
            moveout: 1090,
          },
          water: emptyMoveoutInput().meter.water,
        },
      }),
    );

    expect(outcome).toEqual({ ok: false, reason: "incomplete" });
  });
});

describe("두 달 몫", () => {
  test("앞 달 21일부터 퇴실 달 10일까지 당월 일수로 나누면 구간 몫 10,333원과 10,000원이 합쳐 20,333원이다", () => {
    const outcome = calcMoveout(daysInput({ startDate: "2026-11-21" }));

    expect(outcome.ok && outcome.result.span).toBe("two_month");
    expect(outcome.ok && outcome.result.total).toBe(20333);
    expect(outcome.ok && outcome.result.shares[0]).toMatchObject({
      occupiedDays: 20,
      basisDays: null,
      span: "two_month",
      amount: 20333,
      segments: [
        {
          month: "2026-11",
          start: "2026-11-21",
          end: "2026-11-30",
          days: 10,
          basisDays: 30,
          amount: 10333,
        },
        {
          month: "2026-12",
          start: "2026-12-01",
          end: "2026-12-10",
          days: 10,
          basisDays: 31,
          amount: 10000,
        },
      ],
    });
  });

  test("30일 고정 기준이면 두 구간 모두 30일로 나눠 합이 20,666원이다", () => {
    const outcome = calcMoveout(
      daysInput({ startDate: "2026-11-21", dayRule: "fixed30" }),
    );

    expect(outcome.ok && outcome.result.total).toBe(20666);
    expect(outcome.ok && outcome.result.shares[0]).toMatchObject({
      segments: [
        { basisDays: 30, amount: 10333 },
        { basisDays: 30, amount: 10333 },
      ],
    });
  });

  test.each([
    [
      "앞 달 1일에 시작해 퇴실 달 10일까지 거주하면 한 달 몫 31,000원에 10,000원을 더한다",
      "2026-11-01",
      "2026-12-10",
      41000,
    ],
    [
      "앞 달 마지막 날 하루와 퇴실 달 첫날 하루만 거주하면 1,033원과 1,000원을 더한다",
      "2026-11-30",
      "2026-12-01",
      2033,
    ],
    [
      "12월 1일에 시작해 다음 해 1월 5일까지 거주하면 한 달 몫 31,000원에 5,000원을 더한다",
      "2026-12-01",
      "2027-01-05",
      36000,
    ],
    [
      "윤년 2월 29일까지 거주하면 1월 하루 1,000원과 2월 한 달 몫 31,000원을 더한다",
      "2028-01-31",
      "2028-02-29",
      32000,
    ],
  ])("%s", (_title, startDate, moveoutDate, total) => {
    const outcome = calcMoveout(daysInput({ startDate, moveoutDate }));

    expect(outcome.ok && outcome.result.span).toBe("two_month");
    expect(outcome.ok && outcome.result.total).toBe(total);
  });

  test("해를 넘기는 기간의 구간 달은 2026-12 와 2027-01 이다", () => {
    const outcome = calcMoveout(
      daysInput({ startDate: "2026-12-01", moveoutDate: "2027-01-05" }),
    );

    expect(
      outcome.ok &&
        outcome.result.shares[0].kind === "days" &&
        outcome.result.shares[0].segments.map((segment) => segment.month),
    ).toEqual(["2026-12", "2027-01"]);
  });

  test("윤년 2월 구간은 당월 일수 29일로 나눈다", () => {
    const outcome = calcMoveout(
      daysInput({ startDate: "2028-01-31", moveoutDate: "2028-02-29" }),
    );

    expect(outcome.ok && outcome.result.shares[0]).toMatchObject({
      segments: [{ basisDays: 31 }, { basisDays: 29 }],
    });
  });

  test("전기 31,000원과 수도 62,000원이 모두 두 달이면 20,333원과 40,666원을 더해 60,999원이다", () => {
    const outcome = calcMoveout(
      daysInput({
        startDate: "2026-11-21",
        utility: "both",
        monthShare: { electric: 31000, water: 62000 },
      }),
    );

    expect(outcome.ok && outcome.result.total).toBe(60999);
    expect(outcome.ok && outcome.result.shares).toMatchObject([
      { utility: "electric", amount: 20333 },
      {
        utility: "water",
        amount: 40666,
        segments: [{ amount: 20666 }, { amount: 20000 }],
      },
    ]);
  });
});

describe("30일 고정 상한", () => {
  test("30일 고정 기준에서 31일을 거주하면 32,033원이 아니라 한 달 몫 31,000원으로 묶고 상한 표시를 켠다", () => {
    const outcome = calcMoveout(
      daysInput({
        startDate: "2026-12-01",
        moveoutDate: "2026-12-31",
        dayRule: "fixed30",
      }),
    );

    expect(outcome.ok && outcome.result).toMatchObject({
      capped: true,
      total: 31000,
      shares: [
        {
          capped: true,
          segments: [
            { days: 31, rawAmount: 32033, amount: 31000, capped: true },
          ],
        },
      ],
    });
  });

  test("당월 일수 기준에서 31일을 거주하면 31,000원이고 상한 표시를 켜지 않는다", () => {
    const outcome = calcMoveout(
      daysInput({ startDate: "2026-12-01", moveoutDate: "2026-12-31" }),
    );

    expect(outcome.ok && outcome.result).toMatchObject({
      capped: false,
      total: 31000,
    });
  });

  test("30일 고정 기준에서 정확히 30일을 거주하면 31,000원이고 상한 표시를 켜지 않는다", () => {
    const outcome = calcMoveout(
      daysInput({
        startDate: "2026-11-01",
        moveoutDate: "2026-11-30",
        dayRule: "fixed30",
      }),
    );

    expect(outcome.ok && outcome.result).toMatchObject({
      capped: false,
      total: 31000,
    });
  });

  test("앞 달 31일 거주가 30일을 넘으면 앞 구간만 31,000원으로 묶고 퇴실 달 10,333원을 더해 41,333원이다", () => {
    const outcome = calcMoveout(
      daysInput({
        startDate: "2026-10-01",
        moveoutDate: "2026-11-10",
        dayRule: "fixed30",
      }),
    );

    expect(outcome.ok && outcome.result).toMatchObject({
      capped: true,
      total: 41333,
      shares: [
        {
          capped: true,
          segments: [
            { days: 31, amount: 31000, capped: true },
            { days: 10, amount: 10333, capped: false },
          ],
        },
      ],
    });
  });

  test("눈금 기준 결과는 한 달이고 상한 표시를 켜지 않는다", () => {
    const outcome = calcMoveout(meterInput());

    expect(outcome.ok && outcome.result).toMatchObject({
      span: "one_month",
      capped: false,
    });
  });
});

describe("날짜 범위 오류", () => {
  test.each([
    [
      "퇴실일 12월 10일에 시작일이 앞 달 1일이면 통과한다",
      "2026-11-01",
      "2026-12-10",
      null,
    ],
    [
      "퇴실일 12월 10일에 시작일이 10월 31일이면 시작일이 너무 이르다",
      "2026-10-31",
      "2026-12-10",
      "start_too_early",
    ],
    [
      "퇴실일 1월 5일에 시작일이 앞 달 1일이면 통과한다",
      "2026-12-01",
      "2027-01-05",
      null,
    ],
    [
      "퇴실일 1월 5일에 시작일이 11월 30일이면 시작일이 너무 이르다",
      "2026-11-30",
      "2027-01-05",
      "start_too_early",
    ],
    [
      "퇴실일이 시작일보다 하루 앞서면 퇴실일이 시작일보다 앞선다",
      "2026-12-10",
      "2026-12-09",
      "moveout_before_start",
    ],
  ])("%s", (_title, startDate, moveoutDate, kind) => {
    const outcome = calcMoveout(daysInput({ startDate, moveoutDate }));

    if (kind === null) {
      expect(outcome.ok).toBe(true);
    } else {
      expect(outcome).toEqual({
        ok: false,
        reason: "invalid",
        errors: [{ kind }],
      });
    }
  });
});

describe("날짜 꼴 오류", () => {
  test.each([
    "2026-12-32",
    "2026-02-30",
    "2027-02-29",
    "20261201",
    "2026-1-05",
  ])("퇴실일이 %s 이면 퇴실일 칸의 date_format 으로 막는다", (moveoutDate) => {
    const outcome = calcMoveout(daysInput({ moveoutDate }));

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "date_format", field: "moveoutDate" }],
    });
  });

  test("일할 시작일이 20261201 이면 시작일 칸의 date_format 으로 막는다", () => {
    const outcome = calcMoveout(daysInput({ startDate: "20261201" }));

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "date_format", field: "startDate" }],
    });
  });

  test("두 날짜가 모두 틀리면 퇴실일, 시작일 순서로 오류를 낸다", () => {
    const outcome = calcMoveout(
      daysInput({ moveoutDate: "2026-12-32", startDate: "20261201" }),
    );

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [
        { kind: "date_format", field: "moveoutDate" },
        { kind: "date_format", field: "startDate" },
      ],
    });
  });

  test("눈금 방식에서도 퇴실일 꼴이 틀리면 막고 쓰지 않는 시작일의 틀린 글자는 무시한다", () => {
    const bad = calcMoveout(meterInput({ moveoutDate: "2026-12-32" }));
    const ignored = calcMoveout(meterInput({ startDate: "abc" }));

    expect(bad).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "date_format", field: "moveoutDate" }],
    });
    expect(ignored.ok).toBe(true);
  });

  test("눈금 오류와 날짜 꼴 오류가 함께 있으면 눈금 오류가 앞선다", () => {
    const outcome = calcMoveout(
      meterInput({
        moveoutDate: "2026-12-32",
        meter: {
          electric: {
            billTotal: 90000,
            billUsage: 450,
            prev: 1100,
            moveout: 1090,
          },
          water: emptyMoveoutInput().meter.water,
        },
      }),
    );

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [
        { kind: "meter_decreased", utility: "electric" },
        { kind: "date_format", field: "moveoutDate" },
      ],
    });
  });
});

describe("칸을 떠나기 전 날짜 오류", () => {
  test("틀린 퇴실일은 칸을 떠나기 전에는 incomplete 이고 떠난 뒤에는 date_format 이다", () => {
    const input = daysInput({ moveoutDate: "2026-12-32" });

    expect(
      calcMoveout(input, { touched: { moveoutDate: false, startDate: true } }),
    ).toEqual({ ok: false, reason: "incomplete" });
    expect(
      calcMoveout(input, { touched: { moveoutDate: true, startDate: false } }),
    ).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "date_format", field: "moveoutDate" }],
    });
  });

  test("틀린 시작일은 칸을 떠나기 전에는 incomplete 이고 떠난 뒤에는 date_format 이다", () => {
    const input = daysInput({ startDate: "20261201" });

    expect(
      calcMoveout(input, { touched: { moveoutDate: true, startDate: false } }),
    ).toEqual({ ok: false, reason: "incomplete" });
    expect(
      calcMoveout(input, { touched: { moveoutDate: false, startDate: true } }),
    ).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "date_format", field: "startDate" }],
    });
  });

  test("범위 오류는 두 칸을 모두 떠나기 전에도 난다", () => {
    const outcome = calcMoveout(daysInput({ startDate: "2026-10-31" }), {
      touched: { moveoutDate: false, startDate: false },
    });

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "start_too_early" }],
    });
  });
});

describe("판정 순서", () => {
  test("전기 눈금이 줄었으면 수도 칸이 비어 있어도 빈 입력보다 오류를 먼저 돌려준다", () => {
    const outcome = calcMoveout(
      meterInput({
        utility: "both",
        meter: {
          electric: {
            billTotal: 90000,
            billUsage: 450,
            prev: 1100,
            moveout: 1090,
          },
          water: emptyMoveoutInput().meter.water,
        },
      }),
    );

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "meter_decreased", utility: "electric" }],
    });
  });

  test("거주 일수 방식에서 한 달 몫이 비어 있어도 날짜가 범위를 벗어났으면 오류를 먼저 돌려준다", () => {
    const outcome = calcMoveout(
      daysInput({
        moveoutDate: "2026-11-30",
        monthShare: { electric: null, water: null },
      }),
    );

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "moveout_before_start" }],
    });
  });
});

describe("빈 입력", () => {
  test.each([
    ["아무것도 넣지 않은 입력", emptyMoveoutInput()],
    [
      "고지서 사용량이 0 인 눈금 입력",
      meterInput({
        meter: {
          electric: {
            billTotal: 90000,
            billUsage: 0,
            prev: 1100,
            moveout: 1160,
          },
          water: emptyMoveoutInput().meter.water,
        },
      }),
    ],
    [
      "한 달 몫이 0 인 거주 일수 입력",
      daysInput({ monthShare: { electric: null, water: 0 } }),
    ],
    ["일할 시작일이 빈 거주 일수 입력", daysInput({ startDate: "" })],
    ["퇴실일이 빈 거주 일수 입력", daysInput({ moveoutDate: "" })],
  ])("%s 은 오류 없이 incomplete 이다", (_title, input) => {
    expect(calcMoveout(input)).toEqual({ ok: false, reason: "incomplete" });
  });
});

describe("호실 이름", () => {
  test("호실 이름 앞뒤 공백은 떼고 이름이 비어도 계산한다", () => {
    const trimmed = calcMoveout(meterInput({ unitName: "  201호 " }));
    const blank = calcMoveout(meterInput({ unitName: "   " }));

    expect(trimmed.ok && trimmed.result.unitName).toBe("201호");
    expect(blank.ok && blank.result.unitName).toBe("");
    expect(blank.ok && blank.result.total).toBe(12000);
  });
});

describe("날짜 보조", () => {
  test("달의 날 수를 세고 윤년 2월은 29일이며 날짜가 아니면 0 이다", () => {
    expect(daysInMonth("2026-12-10")).toBe(31);
    expect(daysInMonth("2027-02-01")).toBe(28);
    expect(daysInMonth("2028-02-10")).toBe(29);
    expect(daysInMonth("2026-02-30")).toBe(0);
  });

  test("거주 일수는 양끝을 포함해 세고 끝이 앞서거나 날짜가 아니면 0 이다", () => {
    expect(occupiedDays("2026-12-01", "2026-12-10")).toBe(10);
    expect(occupiedDays("2026-12-10", "2026-12-10")).toBe(1);
    expect(occupiedDays("2026-12-10", "2026-12-09")).toBe(0);
    expect(occupiedDays("", "2026-12-09")).toBe(0);
  });

  test("퇴실일이 속한 달 1일을 돌려주고 날짜가 아니면 빈 문자열이다", () => {
    expect(firstDayOfMonth("2026-12-10")).toBe("2026-12-01");
    expect(firstDayOfMonth("2026-12-1")).toBe("");
  });

  test("날짜 꼴과 달력 존재를 함께 따져 윤년 2028-02-29 는 참이고 2026-02-30 같은 날은 거짓이다", () => {
    expect(isIsoDate("2026-12-10")).toBe(true);
    expect(isIsoDate("2028-02-29")).toBe(true);
    for (const value of [
      "2026-12-32",
      "2026-02-30",
      "2027-02-29",
      "20261201",
      "2026-1-05",
      "",
    ]) {
      expect(isIsoDate(value)).toBe(false);
    }
  });

  test("앞 달 1일을 돌려주고 해를 넘기며 날짜가 아니면 빈 문자열이다", () => {
    expect(prevMonthStart("2026-03-31")).toBe("2026-02-01");
    expect(prevMonthStart("2027-01-05")).toBe("2026-12-01");
    expect(prevMonthStart("2026-12-1")).toBe("");
  });

  test("달 구간은 같은 달이면 하나, 바로 앞 달에서 시작하면 둘이고 두 달 넘게 벌어졌거나 끝이 앞서면 비어 있다", () => {
    expect(monthSegments("2026-12-01", "2026-12-10")).toEqual([
      { month: "2026-12", start: "2026-12-01", end: "2026-12-10", days: 10 },
    ]);
    expect(monthSegments("2028-02-20", "2028-03-05")).toEqual([
      { month: "2028-02", start: "2028-02-20", end: "2028-02-29", days: 10 },
      { month: "2028-03", start: "2028-03-01", end: "2028-03-05", days: 5 },
    ]);
    expect(monthSegments("2026-10-31", "2026-12-10")).toEqual([]);
    expect(monthSegments("2026-12-10", "2026-12-09")).toEqual([]);
  });

  test("계산 결과의 기간 종류는 거주 일수 두 달이면 two_month, 눈금이면 one_month 이다", () => {
    const two = calcMoveout(daysInput({ startDate: "2026-11-21" }));
    const meter = calcMoveout(meterInput());

    expect(two.ok && moveoutSpan(two.result)).toBe("two_month");
    expect(meter.ok && moveoutSpan(meter.result)).toBe("one_month");
  });

  test("공과금 단위는 전기가 kWh, 수도가 m³ 이다", () => {
    expect(utilityUnit("electric")).toBe("kWh");
    expect(utilityUnit("water")).toBe("m³");
  });
});

describe("일할 시작일 자동 채움", () => {
  test("시작일이 비어 있고 퇴실일이 날짜면 퇴실일이 속한 달 1일로 채운다", () => {
    expect(fillStartDate("", "2026-12-10")).toBe("2026-12-01");
  });

  test("시작일에 값이 있으면 퇴실일이 다른 달이어도 덮어쓰지 않는다", () => {
    expect(fillStartDate("2026-12-01", "2027-01-05")).toBe("2026-12-01");
  });

  test("시작일이 비어 있어도 퇴실일이 날짜가 아니면 비워 둔다", () => {
    expect(fillStartDate("", "2026-12-1")).toBe("");
  });
});

describe("숫자 칸 읽기", () => {
  test("쉼표와 문자를 지우고 허용 자릿수에서 자른다", () => {
    expect(parseCount("90,000원", 9)).toBe(90000);
    expect(parseCount("1234567", 4)).toBe(1234);
  });

  test("지울 글자만 남거나 빈 문자열이면 null 이고 0 과 앞자리 0 은 숫자로 읽는다", () => {
    expect(parseCount("", 9)).toBeNull();
    expect(parseCount("abc", 9)).toBeNull();
    expect(parseCount("0", 9)).toBe(0);
    expect(parseCount("05", 9)).toBe(5);
  });
});
