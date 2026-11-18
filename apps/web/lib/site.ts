export const SITE_NAME = "호실 공과금 정산기";
export const SERVICE_NAME = SITE_NAME;

const DEFAULT_SITE_URL = "https://hosil-utility-split.web.app";

// 환경변수가 비어 있으면 다음 후보로 넘어가고, 끝의 / 는 떼어 낸다
export function siteUrl(): string {
  const candidates = [process.env.SDLC_SITE_URL, process.env.SITE_BASE_URL];
  const found = candidates.find((value) => value !== undefined && value !== "");
  return (found ?? DEFAULT_SITE_URL).replace(/\/+$/, "");
}
