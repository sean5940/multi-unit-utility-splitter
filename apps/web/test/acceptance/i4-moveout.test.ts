// @vitest-environment jsdom
import { beforeEach, expect, test } from "vitest";
import {
  calcMoveout,
  isIsoDate,
  monthSegments,
  prevMonthStart,
} from "../../lib/moveout";
import {
  hasRecentMoveoutCalc,
  markMoveoutCalc,
} from "../../lib/moveout-analytics";
import {
  FIXED30_CAP_NOTE,
  buildMoveoutNotice,
  segmentBasisLabel,
} from "../../lib/moveout-notice";
import {
  BOTH_TWO_MONTH_INPUT,
  CAP_INPUT,
  CAP_NOTE_TEXT,
  CROSS_YEAR_INPUT,
  DAYS_INPUT,
  METER_INPUT,
  MOVEOUT_CALC_KEY,
  TWO_MONTH_INPUT,
  attempt,
  capNoticeLines,
  daysNoticeLines,
  segmentsOf,
  twoMonthNoticeLines,
} from "./support/i4-base";

beforeEach(() => {
  sessionStorage.clear();
});

test("TC-multi-unit-utility-splitter-i4-002 calcMoveout 이 두 달 구간·30일 고정 상한·한 달 결과를 돌려준다", () => {
  expect(attempt(() => calcMoveout(TWO_MONTH_INPUT))).toMatchObject({
    ok: true,
    result: {
      basis: "days",
      span: "two_month",
      capped: false,
      total: 20333,
      shares: [
        {
          kind: "days",
          utility: "water",
          monthShare: 31000,
          startDate: "2026-11-21",
          moveoutDate: "2026-12-10",
          occupiedDays: 20,
          basisDays: null,
          span: "two_month",
          capped: false,
          amount: 20333,
          segments: [
            {
              month: "2026-11",
              start: "2026-11-21",
              end: "2026-11-30",
              days: 10,
              basisDays: 30,
              rawAmount: 10333,
              amount: 10333,
              capped: false,
            },
            {
              month: "2026-12",
              start: "2026-12-01",
              end: "2026-12-10",
              days: 10,
              basisDays: 31,
              rawAmount: 10000,
              amount: 10000,
              capped: false,
            },
          ],
        },
      ],
    },
  });

  expect(
    attempt(() => calcMoveout({ ...TWO_MONTH_INPUT, dayRule: "fixed30" })),
  ).toMatchObject({
    ok: true,
    result: {
      total: 20666,
      shares: [
        {
          segments: [
            { basisDays: 30, amount: 10333 },
            { basisDays: 30, amount: 10333 },
          ],
        },
      ],
    },
  });

  expect(attempt(() => calcMoveout(DAYS_INPUT))).toMatchObject({
    ok: true,
    result: {
      span: "one_month",
      total: 10000,
      shares: [{ basisDays: 31, segments: [{}] }],
    },
  });
  expect(
    attempt(() => calcMoveout({ ...DAYS_INPUT, dayRule: "fixed30" })),
  ).toMatchObject({
    ok: true,
    result: { total: 10333, shares: [{ basisDays: 30 }] },
  });

  expect(
    attempt(() => calcMoveout({ ...CAP_INPUT, dayRule: "fixed30" })),
  ).toMatchObject({
    ok: true,
    result: {
      capped: true,
      total: 31000,
      shares: [
        {
          capped: true,
          segments: [
            {
              days: 31,
              basisDays: 30,
              rawAmount: 32033,
              amount: 31000,
              capped: true,
            },
          ],
        },
      ],
    },
  });
  expect(attempt(() => calcMoveout(CAP_INPUT))).toMatchObject({
    ok: true,
    result: {
      capped: false,
      shares: [
        {
          segments: [{ days: 31, basisDays: 31, amount: 31000, capped: false }],
        },
      ],
    },
  });

  expect(attempt(() => calcMoveout(CROSS_YEAR_INPUT))).toMatchObject({
    ok: true,
    result: {
      span: "two_month",
      total: 36000,
      shares: [
        {
          segments: [
            { month: "2026-12", days: 31, basisDays: 31, amount: 31000 },
            { month: "2027-01", days: 5, basisDays: 31, amount: 5000 },
          ],
        },
      ],
    },
  });

  expect(attempt(() => calcMoveout(BOTH_TWO_MONTH_INPUT))).toMatchObject({
    ok: true,
    result: {
      total: 60999,
      shares: [
        {
          utility: "electric",
          amount: 20333,
          segments: [{ month: "2026-11" }, { month: "2026-12" }],
        },
        {
          utility: "water",
          amount: 40666,
          segments: [{ amount: 20666 }, { amount: 20000 }],
        },
      ],
    },
  });

  expect(attempt(() => calcMoveout(METER_INPUT))).toMatchObject({
    ok: true,
    result: { span: "one_month", capped: false, total: 12000 },
  });

  expect(attempt(() => monthSegments("2026-11-21", "2026-12-10"))).toEqual([
    { month: "2026-11", start: "2026-11-21", end: "2026-11-30", days: 10 },
    { month: "2026-12", start: "2026-12-01", end: "2026-12-10", days: 10 },
  ]);
  expect(attempt(() => monthSegments("2026-12-01", "2026-12-10"))).toHaveLength(
    1,
  );
});

test("TC-multi-unit-utility-splitter-i4-003 calcMoveout 이 날짜 꼴·범위 오류와 칸을 떠나기 전의 incomplete 를 가른다", () => {
  expect(
    attempt(() => calcMoveout({ ...DAYS_INPUT, startDate: "2026-10-31" })),
  ).toEqual({
    ok: false,
    reason: "invalid",
    errors: [{ kind: "start_too_early" }],
  });
  expect(
    attempt(() =>
      calcMoveout({
        ...DAYS_INPUT,
        startDate: "2026-12-01",
        moveoutDate: "2026-11-30",
      }),
    ),
  ).toEqual({
    ok: false,
    reason: "invalid",
    errors: [{ kind: "moveout_before_start" }],
  });
  expect(
    attempt(() => calcMoveout({ ...DAYS_INPUT, moveoutDate: "2026-12-32" })),
  ).toEqual({
    ok: false,
    reason: "invalid",
    errors: [{ kind: "date_format", field: "moveoutDate" }],
  });
  expect(
    attempt(() => calcMoveout({ ...DAYS_INPUT, startDate: "20261201" })),
  ).toEqual({
    ok: false,
    reason: "invalid",
    errors: [{ kind: "date_format", field: "startDate" }],
  });

  const badMoveout = { ...DAYS_INPUT, moveoutDate: "2026-12-32" };
  expect(
    attempt(() =>
      calcMoveout(badMoveout, {
        touched: { moveoutDate: false, startDate: true },
      }),
    ),
  ).toEqual({ ok: false, reason: "incomplete" });
  expect(
    attempt(() =>
      calcMoveout(badMoveout, {
        touched: { moveoutDate: true, startDate: false },
      }),
    ),
  ).toEqual({
    ok: false,
    reason: "invalid",
    errors: [{ kind: "date_format", field: "moveoutDate" }],
  });
  expect(
    attempt(() =>
      calcMoveout(
        { ...DAYS_INPUT, startDate: "2026-10-31" },
        { touched: { moveoutDate: false, startDate: false } },
      ),
    ),
  ).toEqual({
    ok: false,
    reason: "invalid",
    errors: [{ kind: "start_too_early" }],
  });

  expect(
    attempt(() => calcMoveout({ ...DAYS_INPUT, moveoutDate: "" })),
  ).toEqual({ ok: false, reason: "incomplete" });
  expect(
    attempt(() => calcMoveout({ ...METER_INPUT, startDate: "abc" })),
  ).toMatchObject({ ok: true });

  for (const value of ["2026-12-10", "2028-02-29"]) {
    expect(attempt(() => isIsoDate(value))).toBe(true);
  }
  for (const value of [
    "2026-12-32",
    "2026-02-30",
    "20261201",
    "2026-1-05",
    "",
  ]) {
    expect(attempt(() => isIsoDate(value))).toBe(false);
  }
  expect(attempt(() => prevMonthStart("2026-12-10"))).toBe("2026-11-01");
  expect(attempt(() => prevMonthStart("2027-01-05"))).toBe("2026-12-01");
});

test("TC-multi-unit-utility-splitter-i4-007 buildMoveoutNotice 가 두 달 구간 줄·합계와 상한 줄을 본문 틀대로 낸다", () => {
  const url = "https://example.test/moveout";

  const two = attempt(() => calcMoveout(TWO_MONTH_INPUT));
  expect(two).toMatchObject({ ok: true });
  if (!("ok" in two) || !two.ok) return;
  const twoText = attempt(() => buildMoveoutNotice(two.result, url));
  expect(typeof twoText === "string" ? twoText.split("\n") : twoText).toEqual(
    twoMonthNoticeLines(url),
  );

  const cap = attempt(() => calcMoveout({ ...CAP_INPUT, dayRule: "fixed30" }));
  expect(cap).toMatchObject({ ok: true });
  if (!("ok" in cap) || !cap.ok) return;
  const capText = attempt(() => buildMoveoutNotice(cap.result, url));
  expect(typeof capText === "string" ? capText.split("\n") : capText).toEqual(
    capNoticeLines(url),
  );

  const days = attempt(() => calcMoveout(DAYS_INPUT));
  expect(days).toMatchObject({ ok: true });
  if (!("ok" in days) || !days.ok) return;
  const daysText = attempt(() => buildMoveoutNotice(days.result, url));
  expect(
    typeof daysText === "string" ? daysText.split("\n") : daysText,
  ).toEqual(daysNoticeLines(url, "actual"));

  expect(FIXED30_CAP_NOTE).toBe(CAP_NOTE_TEXT);

  const [firstSegment] = segmentsOf(two);
  expect(attempt(() => segmentBasisLabel(firstSegment))).toBe(
    "11월 10일 ÷ 30일",
  );
  const crossYear = attempt(() => calcMoveout(CROSS_YEAR_INPUT));
  expect(crossYear).toMatchObject({ ok: true });
  const secondSegment = segmentsOf(crossYear)[1];
  expect(attempt(() => segmentBasisLabel(secondSegment))).toBe(
    "1월 5일 ÷ 31일",
  );
});

test("TC-multi-unit-utility-splitter-i4-014 hasRecentMoveoutCalc 가 표지를 남긴 뒤 30분 안에만 참을 돌려주고 표지를 지우지 않는다", () => {
  const markedAt = new Date("2026-12-10T09:00:00.000Z");
  const after = (minutes: number) =>
    new Date(markedAt.getTime() + minutes * 60_000);

  expect(attempt(() => hasRecentMoveoutCalc(markedAt))).toBe(false);

  attempt(() => markMoveoutCalc(markedAt));
  expect(attempt(() => hasRecentMoveoutCalc(after(29)))).toBe(true);
  expect(attempt(() => hasRecentMoveoutCalc(after(31)))).toBe(false);
  expect(sessionStorage.getItem(MOVEOUT_CALC_KEY)).toBeTruthy();
});
