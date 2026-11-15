import { describe, expect, it } from "vitest";
import { uxKeys } from "./ux-keys";

const entries = Object.entries(uxKeys);

// 값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다
function deriveName(value: string): string {
  const words = value.replace(/^ux\./, "").split(/[._]/);
  return words
    .map((word, index) =>
      index === 0 ? word : word[0].toUpperCase() + word.slice(1),
    )
    .join("");
}

describe("UX Key 상수", () => {
  it("Key 는 모두 46개다", () => {
    expect(entries).toHaveLength(46);
  });

  it("화면별 Key 수는 정산 입력 30개, 안내문 7개, 구독 안내 9개다", () => {
    const countOf = (screen: string) =>
      entries.filter(([, value]) => value.includes(`.${screen}.`)).length;

    expect([countOf("01"), countOf("02"), countOf("03")]).toEqual([30, 7, 9]);
  });

  it("모든 값이 ux.multi_unit_utility_splitter.화면번호.이름 꼴이다", () => {
    const pattern =
      /^ux\.multi_unit_utility_splitter\.(01|02|03)\.[a-z][a-z_]*$/;

    expect(entries.filter(([, value]) => !pattern.test(value))).toEqual([]);
  });

  it("상수 이름은 값을 .·_ 로 나눠 camelCase 로 이은 이름과 같다", () => {
    expect(
      entries.filter(([name, value]) => name !== deriveName(value)),
    ).toEqual([]);
  });

  it("같은 값을 가진 Key 가 없다", () => {
    const values = entries.map(([, value]) => value);

    expect(new Set(values).size).toBe(values.length);
  });
});
