import { describe, expect, test } from "vitest";
import {
  calcMoveout,
  daysInMonth,
  emptyMoveoutInput,
  fillStartDate,
  firstDayOfMonth,
  occupiedDays,
  parseCount,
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

describe("날짜 오류", () => {
  test.each([
    ["퇴실일이 일할 시작일보다 앞서면", "2026-11-30"],
    ["퇴실일이 일할 시작일과 다른 달이면", "2027-01-05"],
  ])("%s date_out_of_range 로 막는다", (_title, moveoutDate) => {
    const outcome = calcMoveout(daysInput({ moveoutDate }));

    expect(outcome).toEqual({
      ok: false,
      reason: "invalid",
      errors: [{ kind: "date_out_of_range" }],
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
      errors: [{ kind: "date_out_of_range" }],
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
    ["달력에 없는 퇴실일 2026-02-30", daysInput({ moveoutDate: "2026-02-30" })],
    ["꼴이 틀린 퇴실일 2026-12-1", daysInput({ moveoutDate: "2026-12-1" })],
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
