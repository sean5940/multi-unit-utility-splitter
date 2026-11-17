import { expect, test } from "vitest";
import {
  calcMoveout,
  daysInMonth,
  emptyMoveoutInput,
  firstDayOfMonth,
  occupiedDays,
} from "../../lib/moveout";
import { buildMoveoutNotice, moveoutPageUrl } from "../../lib/moveout-notice";
import {
  BOTH_INPUT,
  DAYS_INPUT,
  METER_INPUT,
  attempt,
  daysNoticeLines,
  meterNoticeLines,
} from "./support/i3-base";

test("TC-multi-unit-utility-splitter-i3-002 calcMoveout 이 눈금·일수 몫과 검사 결과를 돌려준다", () => {
  expect(attempt(() => calcMoveout(METER_INPUT))).toMatchObject({
    ok: true,
    result: {
      unitName: "201호",
      moveoutDate: "2026-12-10",
      basis: "meter",
      dayRule: null,
      total: 12000,
      shares: [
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
      ],
    },
  });

  expect(attempt(() => calcMoveout(DAYS_INPUT))).toMatchObject({
    ok: true,
    result: {
      shares: [
        {
          kind: "days",
          utility: "water",
          monthShare: 31000,
          startDate: "2026-12-01",
          moveoutDate: "2026-12-10",
          occupiedDays: 10,
          basisDays: 31,
          amount: 10000,
        },
      ],
    },
  });

  expect(
    attempt(() => calcMoveout({ ...DAYS_INPUT, dayRule: "fixed30" })),
  ).toMatchObject({
    ok: true,
    result: { shares: [{ basisDays: 30, amount: 10333 }] },
  });

  expect(attempt(() => calcMoveout(BOTH_INPUT))).toMatchObject({
    ok: true,
    result: {
      total: 15000,
      shares: [
        { utility: "electric", amount: 12000 },
        { utility: "water", unitPriceWon: 500, usage: 6, amount: 3000 },
      ],
    },
  });

  expect(
    attempt(() =>
      calcMoveout({
        ...METER_INPUT,
        meter: {
          ...METER_INPUT.meter,
          electric: { ...METER_INPUT.meter.electric, moveout: 1090 },
        },
      }),
    ),
  ).toEqual({
    ok: false,
    reason: "invalid",
    errors: [{ kind: "meter_decreased", utility: "electric" }],
  });

  // 3차 date_out_of_range 는 없어졌다(TC-multi-unit-utility-splitter-i4-003)
  expect(
    attempt(() => calcMoveout({ ...DAYS_INPUT, moveoutDate: "2026-11-30" })),
  ).toEqual({
    ok: false,
    reason: "invalid",
    errors: [{ kind: "moveout_before_start" }],
  });
  expect(
    attempt(() => calcMoveout({ ...DAYS_INPUT, moveoutDate: "2027-01-05" })),
  ).toMatchObject({ ok: true, result: { span: "two_month", total: 36000 } });

  expect(attempt(() => calcMoveout(emptyMoveoutInput()))).toEqual({
    ok: false,
    reason: "incomplete",
  });
  expect(
    attempt(() =>
      calcMoveout({
        ...METER_INPUT,
        meter: {
          ...METER_INPUT.meter,
          electric: { ...METER_INPUT.meter.electric, billUsage: 0 },
        },
      }),
    ),
  ).toEqual({ ok: false, reason: "incomplete" });

  expect(attempt(() => daysInMonth("2026-12-10"))).toBe(31);
  expect(attempt(() => daysInMonth("2027-02-01"))).toBe(28);
  expect(attempt(() => occupiedDays("2026-12-01", "2026-12-10"))).toBe(10);
  expect(attempt(() => firstDayOfMonth("2026-12-10"))).toBe("2026-12-01");
});

test("TC-multi-unit-utility-splitter-i3-006 buildMoveoutNotice 가 본문 틀 줄대로 눈금·일수·둘 다 안내 문자를 낸다", () => {
  const url = "https://example.test/moveout";

  const meter = attempt(() => calcMoveout(METER_INPUT));
  expect(meter).toMatchObject({ ok: true });
  if (!("ok" in meter) || !meter.ok) return;
  const meterText = attempt(() => buildMoveoutNotice(meter.result, url));
  expect(
    typeof meterText === "string" ? meterText.split("\n") : meterText,
  ).toEqual(meterNoticeLines(url));

  for (const dayRule of ["actual", "fixed30"] as const) {
    const days = attempt(() => calcMoveout({ ...DAYS_INPUT, dayRule }));
    expect(days).toMatchObject({ ok: true });
    if (!("ok" in days) || !days.ok) return;
    const daysText = attempt(() => buildMoveoutNotice(days.result, url));
    expect(
      typeof daysText === "string" ? daysText.split("\n") : daysText,
    ).toEqual(daysNoticeLines(url, dayRule));
  }

  const both = attempt(() => calcMoveout(BOTH_INPUT));
  expect(both).toMatchObject({ ok: true });
  if (!("ok" in both) || !both.ok) return;
  const bothText = attempt(() => buildMoveoutNotice(both.result, url));
  const bothLines = typeof bothText === "string" ? bothText.split("\n") : [];
  expect(bothLines).toContain("전기 몫 12,000원");
  expect(bothLines).toContain("수도 몫 3,000원");
  expect(bothLines).toContain("퇴실 몫 합계 15,000원");
  expect(bothLines).not.toContain("퇴실 몫 12,000원");

  expect(
    attempt(() => moveoutPageUrl("https://hosil-utility-split.web.app")),
  ).toBe("https://hosil-utility-split.web.app/moveout");
  expect(attempt(() => moveoutPageUrl(undefined))).toBeNull();
});
