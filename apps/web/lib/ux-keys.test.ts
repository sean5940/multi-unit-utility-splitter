import { describe, expect, it } from "vitest";
import { uxKeys } from "./ux-keys";

const entries = Object.entries(uxKeys);

const I2_PREFIX = "ux.multi_unit_utility_splitter_i2.";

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

describe("UX Key 상수", () => {
  it("Key 는 53개다", () => {
    expect(entries).toHaveLength(53);
  });

  it("화면별 Key 수는 정산 입력 35개, 안내문 8개, 구독 안내 10개다", () => {
    expect([
      countOf(entries, "01"),
      countOf(entries, "02"),
      countOf(entries, "03"),
    ]).toEqual([35, 8, 10]);
  });

  it("값은 모두 ux.multi_unit_utility_splitter_i2.화면번호.이름 꼴이다", () => {
    const pattern =
      /^ux\.multi_unit_utility_splitter_i2\.(01|02|03)\.[a-z][a-z_]*$/;

    expect(entries.filter(([, value]) => !pattern.test(value))).toEqual([]);
  });

  it("값은 모두 이번 에픽 앞머리로 시작한다", () => {
    expect(entries.filter(([, value]) => !value.startsWith(I2_PREFIX))).toEqual(
      [],
    );
  });

  it("이번 에픽에 더한 Key 여덟이 있고 03.prereg_offline 은 없다", () => {
    const suffixes = entries.map(([, value]) => value.slice(I2_PREFIX.length));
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
});
