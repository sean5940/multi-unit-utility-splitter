import { afterEach, describe, expect, test, vi } from "vitest";
import { siteUrl } from "./site";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("사이트 주소", () => {
  test("SDLC_SITE_URL 과 SITE_BASE_URL 이 둘 다 있으면 SDLC_SITE_URL 을 쓴다", () => {
    vi.stubEnv("SDLC_SITE_URL", "https://sdlc.example.com");
    vi.stubEnv("SITE_BASE_URL", "https://base.example.com");
    expect(siteUrl()).toBe("https://sdlc.example.com");
  });

  test("SDLC_SITE_URL 이 빈 문자열이면 SITE_BASE_URL 을 쓴다", () => {
    vi.stubEnv("SDLC_SITE_URL", "");
    vi.stubEnv("SITE_BASE_URL", "https://base.example.com");
    expect(siteUrl()).toBe("https://base.example.com");
  });

  test("두 환경변수가 모두 비어 있으면 기본 주소를 쓴다", () => {
    vi.stubEnv("SDLC_SITE_URL", "");
    vi.stubEnv("SITE_BASE_URL", "");
    expect(siteUrl()).toBe("https://hosil-utility-split.web.app");
  });

  test("주소 끝의 슬래시는 모두 뗀다", () => {
    vi.stubEnv("SDLC_SITE_URL", "https://sdlc.example.com//");
    expect(siteUrl()).toBe("https://sdlc.example.com");
  });
});
