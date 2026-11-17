// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { emptyMoveoutInput } from "./moveout";
import {
  MOVEOUT_REFERRAL_KEY,
  MOVEOUT_REFERRAL_TTL_MS,
  consumeMoveoutReferral,
  isOrganicSearchLanding,
  markMoveoutReferral,
  moveoutParams,
} from "./moveout-analytics";

const MARKED_AT = new Date("2026-12-10T09:00:00.000Z");

function after(ms: number): Date {
  return new Date(MARKED_AT.getTime() + ms);
}

beforeEach(() => {
  sessionStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("퇴실 페이지에서 정산 화면으로 간 표지", () => {
  test("표지를 쓰면 클릭한 시각이 ISO 문자열로 저장된다", () => {
    markMoveoutReferral(MARKED_AT);

    expect(sessionStorage.getItem(MOVEOUT_REFERRAL_KEY)).toBe(
      "2026-12-10T09:00:00.000Z",
    );
  });

  test("정확히 30분이 지난 시각까지는 true 이고 읽은 뒤 표지가 지워진다", () => {
    markMoveoutReferral(MARKED_AT);

    expect(consumeMoveoutReferral(after(MOVEOUT_REFERRAL_TTL_MS))).toBe(true);
    expect(sessionStorage.getItem(MOVEOUT_REFERRAL_KEY)).toBeNull();
  });

  test("30분을 1밀리초 넘기면 false 이고 표지는 그래도 지워진다", () => {
    markMoveoutReferral(MARKED_AT);

    expect(consumeMoveoutReferral(after(MOVEOUT_REFERRAL_TTL_MS + 1))).toBe(
      false,
    );
    expect(sessionStorage.getItem(MOVEOUT_REFERRAL_KEY)).toBeNull();
  });

  test("표지가 없으면 false 이다", () => {
    expect(consumeMoveoutReferral(MARKED_AT)).toBe(false);
  });

  test("표지가 날짜가 아닌 글자이면 false 이고 표지는 지워진다", () => {
    sessionStorage.setItem(MOVEOUT_REFERRAL_KEY, "어제");

    expect(consumeMoveoutReferral(MARKED_AT)).toBe(false);
    expect(sessionStorage.getItem(MOVEOUT_REFERRAL_KEY)).toBeNull();
  });

  test("저장소가 읽기와 쓰기를 거부해도 예외 없이 쓰기는 건너뛰고 읽기는 false 이다", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("쓰기 거부", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("읽기 거부", "SecurityError");
    });

    expect(() => markMoveoutReferral(MARKED_AT)).not.toThrow();
    expect(consumeMoveoutReferral(MARKED_AT)).toBe(false);
  });
});

describe("검색 엔진에서 들어온 방문 판정", () => {
  test.each([
    ["구글", "https://www.google.com/"],
    ["구글 한국", "https://www.google.co.kr/"],
    ["네이버", "https://search.naver.com/search.naver?query=퇴실"],
    ["다음", "https://search.daum.net/search?q=퇴실"],
    ["빙", "https://www.bing.com/search?q=퇴실"],
    ["야후", "https://search.yahoo.com/search?p=퇴실"],
    ["덕덕고", "https://duckduckgo.com/?q=퇴실"],
    ["줌", "https://search.zum.com/search.zum?query=퇴실"],
  ])("%s 에서 광고 표지 없이 들어오면 true 이다", (_engine, referrer) => {
    expect(isOrganicSearchLanding(referrer, "")).toBe(true);
  });

  test("검색 엔진에서 들어와도 주소에 utm_medium 이 있으면 false 이다", () => {
    expect(
      isOrganicSearchLanding("https://www.google.com/", "?utm_medium=cpc"),
    ).toBe(false);
  });

  test("검색 엔진에서 들어와도 주소에 gclid 가 있으면 false 이다", () => {
    expect(isOrganicSearchLanding("https://www.google.com/", "?gclid=x")).toBe(
      false,
    );
  });

  test("다른 쿼리만 있는 주소는 광고 표지로 보지 않고 true 이다", () => {
    expect(isOrganicSearchLanding("https://www.google.com/", "?ref=blog")).toBe(
      true,
    );
  });

  test("referrer 가 비어 있으면 false 이다", () => {
    expect(isOrganicSearchLanding("", "")).toBe(false);
  });

  test.each([
    ["검색 엔진이 아닌 사이트", "https://example.com/"],
    ["검색 엔진 이름을 앞에 붙인 낯선 도메인", "https://google.evil.com/"],
    ["검색 엔진 이름이 끝에 붙은 낯선 도메인", "https://notgoogle.com/"],
    ["주소가 아닌 글자", "not a url"],
  ])("referrer 가 %s 이면 false 이다", (_title, referrer) => {
    expect(isOrganicSearchLanding(referrer, "")).toBe(false);
  });
});

describe("퇴실 이벤트 params", () => {
  test("눈금 방식이면 basis 와 utility 만 있고 day_rule 칸이 없다", () => {
    const input = { ...emptyMoveoutInput(), utility: "both" as const };

    expect(moveoutParams(input)).toEqual({ basis: "meter", utility: "both" });
  });

  test("거주 일수 방식이면 day_rule 이 함께 든다", () => {
    const input = {
      ...emptyMoveoutInput(),
      basis: "days" as const,
      utility: "water" as const,
      dayRule: "fixed30" as const,
    };

    expect(moveoutParams(input)).toEqual({
      basis: "days",
      utility: "water",
      day_rule: "fixed30",
    });
  });
});
