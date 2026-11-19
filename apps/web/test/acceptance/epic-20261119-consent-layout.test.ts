// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  CONSENT_BOOT_SCRIPT,
  CONSENT_LAYOUT_ATTR,
  applyConsentLayout,
  consentLayoutFor,
  scrollCompensation,
} from "../../lib/consent-layout";
import { attempt } from "./support/i2-base";
import { CONSENT_KEY } from "./support/i5-base";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute(CONSENT_LAYOUT_ATTR);
});

afterEach(() => {
  vi.restoreAllMocks();
});

// 부트 스크립트를 실행하고 <html> 의 속성을 읽는다. 스크립트가 던지면 그 사실이 값으로 남는다
function runBootScript(): { threw?: string; consent: string | undefined } {
  document.documentElement.removeAttribute(CONSENT_LAYOUT_ATTR);
  const outcome = attempt(() => new Function(CONSENT_BOOT_SCRIPT)());
  const threw =
    typeof outcome === "object" && outcome !== null && "threw" in outcome
      ? (outcome as { threw: string }).threw
      : undefined;
  return { threw, consent: document.documentElement.dataset.consent };
}

test(
  "TC-epic-20261119-010 배치 속성 함수는 동의가 정해졌을 때만 decided 를 내고 부트 스크립트는 저장 값별로 같은 속성을 쓰며 스크롤 보정값은 본문이 올라간 만큼이다",
  { timeout: 30_000 },
  () => {
    // 동의 값에 따른 배치 판정
    expect(consentLayoutFor("granted")).toBe("decided");
    expect(consentLayoutFor("denied")).toBe("decided");
    expect(consentLayoutFor(null)).toBe("pending");

    // <html> 에 다는 속성 이름
    expect(CONSENT_LAYOUT_ATTR).toBe("data-consent");

    // 속성 쓰기
    applyConsentLayout(null);
    expect(document.documentElement.dataset.consent).toBe("pending");
    applyConsentLayout("granted");
    expect(document.documentElement.dataset.consent).toBe("decided");
    applyConsentLayout(null);
    applyConsentLayout("denied");
    expect(document.documentElement.dataset.consent).toBe("decided");

    // 부트 스크립트: 저장 값이 없을 때
    const layerBefore = (window as unknown as { dataLayer?: unknown })
      .dataLayer;
    const scriptsBefore = document.querySelectorAll("script[src]").length;
    expect(runBootScript()).toEqual({ threw: undefined, consent: "pending" });

    // 부트 스크립트: 저장 값별
    localStorage.setItem(CONSENT_KEY, "granted");
    expect(runBootScript()).toEqual({ threw: undefined, consent: "decided" });
    localStorage.setItem(CONSENT_KEY, "denied");
    expect(runBootScript()).toEqual({ threw: undefined, consent: "decided" });
    localStorage.setItem(CONSENT_KEY, "xyz");
    expect(runBootScript()).toEqual({ threw: undefined, consent: "pending" });

    // 부트 스크립트: 저장소 읽기가 예외를 던질 때
    localStorage.setItem(CONSENT_KEY, "granted");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("저장소 읽기 차단");
    });
    expect(runBootScript()).toEqual({ threw: undefined, consent: "pending" });
    vi.restoreAllMocks();

    // 부트 스크립트는 gtag 를 싣지 않는다
    expect((window as unknown as { dataLayer?: unknown }).dataLayer).toBe(
      layerBefore,
    );
    expect(document.querySelectorAll("script[src]").length).toBe(scriptsBefore);

    // 스크롤 보정값은 본문이 올라간 만큼이다
    expect(scrollCompensation(208, 48)).toBe(-160);
    expect(scrollCompensation(48, 48)).toBe(0);
  },
);
