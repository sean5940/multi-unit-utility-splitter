import { describe, expect, it } from "vitest";
import { uxKeys } from "./ux-keys";

const entries = Object.entries(uxKeys);

// 이번 에픽 값도 `ux.multi_unit_utility_splitter` 로 시작하므로 1차 접두는 끝 점까지 넣어 비교한다
const FIRST_PREFIX = "ux.multi_unit_utility_splitter.";
const I2_PREFIX = "ux.multi_unit_utility_splitter_i2.";

const firstEntries = entries.filter(([, value]) =>
  value.startsWith(FIRST_PREFIX),
);
const i2Entries = entries.filter(([, value]) => value.startsWith(I2_PREFIX));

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

// 접두를 뗀 `01.file_export` 꼴 목록을 정렬해 돌려준다
function suffixesOf(list: [string, string][], prefix: string): string[] {
  return list.map(([, value]) => value.slice(prefix.length)).sort();
}

describe("1차 UX Key 상수", () => {
  it("1차 Key 는 46개다", () => {
    expect(firstEntries).toHaveLength(46);
  });

  it("1차 화면별 Key 수는 정산 입력 30개, 안내문 7개, 구독 안내 9개다", () => {
    expect([
      countOf(firstEntries, "01"),
      countOf(firstEntries, "02"),
      countOf(firstEntries, "03"),
    ]).toEqual([30, 7, 9]);
  });

  it("1차 값은 모두 ux.multi_unit_utility_splitter.화면번호.이름 꼴이다", () => {
    const pattern =
      /^ux\.multi_unit_utility_splitter\.(01|02|03)\.[a-z][a-z_]*$/;

    expect(firstEntries.filter(([, value]) => !pattern.test(value))).toEqual(
      [],
    );
  });
});

describe("이번 에픽 UX Key 상수", () => {
  it("이번 에픽 Key 는 53개다", () => {
    expect(i2Entries).toHaveLength(53);
  });

  it("이번 에픽 화면별 Key 수는 정산 입력 35개, 안내문 8개, 구독 안내 10개다", () => {
    expect([
      countOf(i2Entries, "01"),
      countOf(i2Entries, "02"),
      countOf(i2Entries, "03"),
    ]).toEqual([35, 8, 10]);
  });

  it("이번 에픽 값은 모두 ux.multi_unit_utility_splitter_i2.화면번호.이름 꼴이다", () => {
    const pattern =
      /^ux\.multi_unit_utility_splitter_i2\.(01|02|03)\.[a-z][a-z_]*$/;

    expect(i2Entries.filter(([, value]) => !pattern.test(value))).toEqual([]);
  });

  it("이번 에픽 Key 목록은 1차 목록에서 03.prereg_offline 을 빼고 새 Key 여덟을 더한 목록과 같다", () => {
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
    const expected = [
      ...suffixesOf(firstEntries, FIRST_PREFIX).filter(
        (suffix) => suffix !== "03.prereg_offline",
      ),
      ...added,
    ].sort();

    expect(suffixesOf(i2Entries, I2_PREFIX)).toEqual(expected);
  });
});

describe("UX Key 상수 전체", () => {
  it("상수 이름은 값을 .·_ 로 나눠 camelCase 로 이은 이름과 같다", () => {
    expect(
      entries.filter(([name, value]) => name !== deriveName(value)),
    ).toEqual([]);
    expect(uxKeys.multiUnitUtilitySplitterI201FileExport).toBe(
      "ux.multi_unit_utility_splitter_i2.01.file_export",
    );
  });

  it("같은 값을 가진 Key 가 없다", () => {
    const values = entries.map(([, value]) => value);

    expect(new Set(values).size).toBe(values.length);
  });

  it("모든 Key 가 1차 묶음과 이번 에픽 묶음 중 하나에 든다", () => {
    expect(firstEntries.length + i2Entries.length).toBe(entries.length);
  });
});
