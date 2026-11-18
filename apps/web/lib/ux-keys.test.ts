import { describe, expect, it } from "vitest";
import { uxKeys } from "./ux-keys";

const entries = Object.entries(uxKeys);

const I2_PREFIX = "ux.multi_unit_utility_splitter_i2.";
const I3_PREFIX = "ux.multi_unit_utility_splitter_i3.";
const I4_PREFIX = "ux.multi_unit_utility_splitter_i4.";
const I5_PREFIX = "ux.multi_unit_utility_splitter_i5.";
const I6_PREFIX = "ux.multi_unit_utility_splitter_i6.";
const I7_PREFIX = "ux.multi_unit_utility_splitter_i7.";
const EPIC_20261119_PREFIX = "ux.epic_20261119.";

const i2Entries = entries.filter(([, value]) => value.startsWith(I2_PREFIX));
const i3Entries = entries.filter(([, value]) => value.startsWith(I3_PREFIX));
const i4Entries = entries.filter(([, value]) => value.startsWith(I4_PREFIX));
const i5Entries = entries.filter(([, value]) => value.startsWith(I5_PREFIX));
const i6Entries = entries.filter(([, value]) => value.startsWith(I6_PREFIX));
const i7Entries = entries.filter(([, value]) => value.startsWith(I7_PREFIX));
const epic20261119Entries = entries.filter(([, value]) =>
  value.startsWith(EPIC_20261119_PREFIX),
);

// 값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다
function deriveName(value: string): string {
  const words = value.replace(/^ux\./, "").split(/[._]/);
  return words
    .map((word, index) =>
      index === 0 ? word : word[0].toUpperCase() + word.slice(1),
    )
    .join("");
}

function countOf(list: [string, string][], screen: string): number {
  return list.filter(([, value]) => value.includes(`.${screen}.`)).length;
}

describe("UX Key 상수 전체", () => {
  it("Key 는 2차 53개, 3차 38개, 4차 8개, 5차 2개, 6차 6개, 7차 3개, 이번 13개를 합쳐 123개다", () => {
    expect(entries).toHaveLength(123);
  });

  it("2차·3차·4차·5차·6차·7차·이번 묶음 어디에도 들지 않는 값이 없다", () => {
    expect(
      i2Entries.length +
        i3Entries.length +
        i4Entries.length +
        i5Entries.length +
        i6Entries.length +
        i7Entries.length +
        epic20261119Entries.length,
    ).toBe(entries.length);
  });

  it("상수 이름은 값을 .·_ 로 나눠 camelCase 로 이은 이름과 같다", () => {
    expect(
      entries.filter(([name, value]) => name !== deriveName(value)),
    ).toEqual([]);
    expect(uxKeys.multiUnitUtilitySplitterI201FileExport).toBe(
      "ux.multi_unit_utility_splitter_i2.01.file_export",
    );
    expect(uxKeys.multiUnitUtilitySplitterI301MainLink).toBe(
      "ux.multi_unit_utility_splitter_i3.01.main_link",
    );
    expect(uxKeys.multiUnitUtilitySplitterI302MoveoutLink).toBe(
      "ux.multi_unit_utility_splitter_i3.02.moveout_link",
    );
    expect(uxKeys.multiUnitUtilitySplitterI401SegmentRow).toBe(
      "ux.multi_unit_utility_splitter_i4.01.segment_row",
    );
    expect(uxKeys.multiUnitUtilitySplitterI402MonthError).toBe(
      "ux.multi_unit_utility_splitter_i4.02.month_error",
    );
    expect(uxKeys.multiUnitUtilitySplitterI501PrevTotalHint).toBe(
      "ux.multi_unit_utility_splitter_i5.01.prev_total_hint",
    );
    expect(uxKeys.multiUnitUtilitySplitterI501TotalWait).toBe(
      "ux.multi_unit_utility_splitter_i5.01.total_wait",
    );
    expect(uxKeys.multiUnitUtilitySplitterI601HistoryDoor).toBe(
      "ux.multi_unit_utility_splitter_i6.01.history_door",
    );
    expect(uxKeys.multiUnitUtilitySplitterI602HistoryDesc).toBe(
      "ux.multi_unit_utility_splitter_i6.02.history_desc",
    );
    expect(uxKeys.multiUnitUtilitySplitterI701MidmonthDoor).toBe(
      "ux.multi_unit_utility_splitter_i7.01.midmonth_door",
    );
    expect(uxKeys.epic2026111901SiteName).toBe("ux.epic_20261119.01.site_name");
  });

  it("같은 값을 가진 Key 가 없다", () => {
    const values = entries.map(([, value]) => value);

    expect(new Set(values).size).toBe(values.length);
  });
});

describe("2차 에픽 UX Key", () => {
  it("Key 는 53개다", () => {
    expect(i2Entries).toHaveLength(53);
  });

  it("화면별 Key 수는 정산 입력 35개, 안내문 8개, 구독 안내 10개다", () => {
    expect([
      countOf(i2Entries, "01"),
      countOf(i2Entries, "02"),
      countOf(i2Entries, "03"),
    ]).toEqual([35, 8, 10]);
  });

  it("값은 모두 ux.multi_unit_utility_splitter_i2.화면번호.이름 꼴이다", () => {
    const pattern =
      /^ux\.multi_unit_utility_splitter_i2\.(01|02|03)\.[a-z][a-z_]*$/;

    expect(i2Entries.filter(([, value]) => !pattern.test(value))).toEqual([]);
  });

  it("2차에 더한 Key 여덟이 있고 03.prereg_offline 은 없다", () => {
    const suffixes = i2Entries.map(([, value]) =>
      value.slice(I2_PREFIX.length),
    );
    const added = [
      "01.file_export",
      "01.file_import",
      "01.import_done",
      "01.import_error",
      "01.total_amount",
      "02.copy_fallback",
      "03.plan_selected",
      "03.prereg_save_error",
    ];

    expect(added.filter((suffix) => !suffixes.includes(suffix))).toEqual([]);
    expect(suffixes).not.toContain("03.prereg_offline");
  });
});

describe("3차 에픽 UX Key", () => {
  it("Key 는 38개다", () => {
    expect(i3Entries).toHaveLength(38);
  });

  it("화면별 Key 수는 퇴실 일할 계산 37개, 정산 입력 퇴실 링크 1개다", () => {
    expect([countOf(i3Entries, "01"), countOf(i3Entries, "02")]).toEqual([
      37, 1,
    ]);
  });

  it("값은 모두 ux.multi_unit_utility_splitter_i3.화면번호.이름 꼴이다", () => {
    const pattern =
      /^ux\.multi_unit_utility_splitter_i3\.(01|02)\.[a-z][a-z0-9_]*$/;

    expect(i3Entries.filter(([, value]) => !pattern.test(value))).toEqual([]);
  });

  it("값의 화면번호 뒤 이름이 정한 38개 목록과 순서까지 같다", () => {
    const suffixes = i3Entries.map(([, value]) =>
      value.slice(I3_PREFIX.length),
    );

    expect(suffixes).toEqual([
      "01.main_link",
      "01.unit_name",
      "01.moveout_date",
      "01.utility_electric",
      "01.utility_water",
      "01.utility_both",
      "01.basis_meter",
      "01.basis_days",
      "01.start_date",
      "01.dayrule_actual",
      "01.dayrule_fixed30",
      "01.date_error",
      "01.utility_group",
      "01.bill_total",
      "01.bill_usage",
      "01.meter_prev",
      "01.meter_moveout",
      "01.meter_error",
      "01.month_share",
      "01.result",
      "01.result_empty",
      "01.result_blocked",
      "01.result_unit_price",
      "01.result_usage",
      "01.result_days",
      "01.result_basis_days",
      "01.result_share",
      "01.result_total",
      "01.reference_note",
      "01.notice_preview",
      "01.notice_empty",
      "01.notice_copy",
      "01.notice_copied",
      "01.notice_copy_error",
      "01.copy_fallback",
      "01.sub_notice",
      "01.pricing_link",
      "02.moveout_link",
    ]);
  });
});

describe("4차 에픽 UX Key", () => {
  it("Key 는 8개다", () => {
    expect(i4Entries).toHaveLength(8);
  });

  it("화면별 Key 수는 퇴실 일할 계산 7개, 정산 입력 정산 월 막힘 1개다", () => {
    expect([countOf(i4Entries, "01"), countOf(i4Entries, "02")]).toEqual([
      7, 1,
    ]);
  });

  it("값은 모두 ux.multi_unit_utility_splitter_i4.화면번호.이름 꼴이다", () => {
    const pattern =
      /^ux\.multi_unit_utility_splitter_i4\.(01|02)\.[a-z][a-z0-9_]*$/;

    expect(i4Entries.filter(([, value]) => !pattern.test(value))).toEqual([]);
  });

  it("값의 화면번호 뒤 이름이 정한 8개 목록과 순서까지 같다", () => {
    const suffixes = i4Entries.map(([, value]) =>
      value.slice(I4_PREFIX.length),
    );

    expect(suffixes).toEqual([
      "01.moveout_date_error",
      "01.start_date_error",
      "01.month_share_hint",
      "01.segment_row",
      "01.segment_basis",
      "01.segment_share",
      "01.cap_note",
      "02.month_error",
    ]);
  });
});

describe("5차 에픽 UX Key", () => {
  it("Key 는 2개다", () => {
    expect(i5Entries).toHaveLength(2);
  });

  it("화면별 Key 수는 정산 입력 다음 달 정산 고리 2개다", () => {
    expect(countOf(i5Entries, "01")).toBe(2);
  });

  it("값은 모두 ux.multi_unit_utility_splitter_i5.화면번호.이름 꼴이다", () => {
    const pattern = /^ux\.multi_unit_utility_splitter_i5\.01\.[a-z][a-z0-9_]*$/;

    expect(i5Entries.filter(([, value]) => !pattern.test(value))).toEqual([]);
  });

  it("값의 화면번호 뒤 이름이 정한 2개 목록과 순서까지 같다", () => {
    const suffixes = i5Entries.map(([, value]) =>
      value.slice(I5_PREFIX.length),
    );

    expect(suffixes).toEqual(["01.prev_total_hint", "01.total_wait"]);
  });
});

describe("6차 에픽 UX Key", () => {
  it("Key 는 6개다", () => {
    expect(i6Entries).toHaveLength(6);
  });

  it("화면별 Key 수는 정산 입력 이력 입구 3개, 세입자 안내문 이력 입구 3개다", () => {
    expect([countOf(i6Entries, "01"), countOf(i6Entries, "02")]).toEqual([
      3, 3,
    ]);
  });

  it("값은 모두 ux.multi_unit_utility_splitter_i6.화면번호.이름 꼴이다", () => {
    const pattern =
      /^ux\.multi_unit_utility_splitter_i6\.(01|02)\.[a-z][a-z0-9_]*$/;

    expect(i6Entries.filter(([, value]) => !pattern.test(value))).toEqual([]);
  });

  it("값의 화면번호 뒤 이름이 정한 6개 목록과 순서까지 같다", () => {
    const suffixes = i6Entries.map(([, value]) =>
      value.slice(I6_PREFIX.length),
    );

    expect(suffixes).toEqual([
      "01.history_door",
      "01.history_title",
      "01.history_desc",
      "02.history_door",
      "02.history_title",
      "02.history_desc",
    ]);
  });
});

describe("7차 에픽 UX Key", () => {
  it("Key 는 3개다", () => {
    expect(i7Entries).toHaveLength(3);
  });

  it("화면별 Key 수는 정산 입력 달 중간 입구 3개다", () => {
    expect(countOf(i7Entries, "01")).toBe(3);
  });

  it("값은 모두 ux.multi_unit_utility_splitter_i7.화면번호.이름 꼴이다", () => {
    const pattern = /^ux\.multi_unit_utility_splitter_i7\.01\.[a-z][a-z0-9_]*$/;

    expect(i7Entries.filter(([, value]) => !pattern.test(value))).toEqual([]);
  });

  it("값의 화면번호 뒤 이름이 정한 3개 목록과 순서까지 같다", () => {
    const suffixes = i7Entries.map(([, value]) =>
      value.slice(I7_PREFIX.length),
    );

    expect(suffixes).toEqual([
      "01.midmonth_door",
      "01.midmonth_title",
      "01.midmonth_desc",
    ]);
  });
});

describe("이번 에픽 UX Key", () => {
  it("Key 는 13개다", () => {
    expect(epic20261119Entries).toHaveLength(13);
  });

  it("화면별 Key 수는 정산 입력 8개, 세입자 안내문 3개, 구독 안내 2개다", () => {
    expect([
      countOf(epic20261119Entries, "01"),
      countOf(epic20261119Entries, "02"),
      countOf(epic20261119Entries, "03"),
    ]).toEqual([8, 3, 2]);
  });

  it("값은 모두 ux.epic_20261119.화면번호.이름 꼴이다", () => {
    const pattern = /^ux\.epic_20261119\.(01|02|03)\.[a-z][a-z0-9_]*$/;

    expect(
      epic20261119Entries.filter(([, value]) => !pattern.test(value)),
    ).toEqual([]);
  });

  it("값의 화면번호 뒤 이름이 정한 13개 목록과 순서까지 같다", () => {
    const suffixes = epic20261119Entries.map(([, value]) =>
      value.slice(EPIC_20261119_PREFIX.length),
    );

    expect(suffixes).toEqual([
      "01.site_name",
      "01.screen_title",
      "01.content",
      "01.unit_title",
      "01.consent_band",
      "01.consent_text",
      "01.action_bar",
      "01.bar_total_label",
      "02.screen_title",
      "02.content",
      "02.action_bar",
      "03.screen_title",
      "03.content",
    ]);
  });
});
