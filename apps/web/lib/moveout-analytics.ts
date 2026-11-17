import type {
  DayRule,
  MoveoutBasis,
  MoveoutInput,
  MoveoutResult,
  MoveoutSpan,
  MoveoutUtilityChoice,
} from "./moveout";

export const MOVEOUT_REFERRAL_KEY = "muus.moveout_ref.v1"; // sessionStorage, 「매달 호실 정산하기」 클릭 시각(ISO)
export const MOVEOUT_REFERRAL_TTL_MS = 1_800_000; // 30분(GA4 세션 제한 시간)
export const MOVEOUT_CALC_MARK_KEY = "muus.moveout_calc.v1"; // sessionStorage, moveout_calc_complete 를 보낸 시각(ISO)

const SEARCH_ENGINE_HOST =
  /^(?:.+\.)?(?:google|naver|daum|bing|yahoo|duckduckgo|zum)\.(?:co\.)?[a-z]{2,}$/;

export function markMoveoutReferral(now: Date = new Date()): void {
  try {
    sessionStorage.setItem(MOVEOUT_REFERRAL_KEY, now.toISOString());
  } catch {
    // 저장소에 쓰지 못하면 표지를 남기지 않는다
  }
}

// 표지가 있고 now 와 30분 안이면 true. 결과와 상관없이 표지를 지운다
export function consumeMoveoutReferral(now: Date = new Date()): boolean {
  try {
    const marked = sessionStorage.getItem(MOVEOUT_REFERRAL_KEY);
    sessionStorage.removeItem(MOVEOUT_REFERRAL_KEY);
    if (marked === null) return false;
    const elapsed = now.getTime() - Date.parse(marked);
    return elapsed >= 0 && elapsed <= MOVEOUT_REFERRAL_TTL_MS;
  } catch {
    return false;
  }
}

// referrer 호스트가 검색 사이트이고 search 에 utm_medium·gclid 가 없으면 true. referrer 가 비면 false
export function isOrganicSearchLanding(
  referrer: string,
  search: string,
): boolean {
  let host: string;
  try {
    host = new URL(referrer).hostname;
  } catch {
    return false;
  }
  if (!SEARCH_ENGINE_HOST.test(host)) return false;
  const params = new URLSearchParams(search);
  return !params.has("utm_medium") && !params.has("gclid");
}

// basis 'meter' 면 day_rule 칸이 없다
export function moveoutParams(input: MoveoutInput): {
  basis: MoveoutBasis;
  utility: MoveoutUtilityChoice;
  day_rule?: DayRule;
} {
  const { basis, utility } = input;
  return basis === "days"
    ? { basis, utility, day_rule: input.dayRule }
    : { basis, utility };
}

// moveout_calc_complete 를 보낸 시각을 표지로 남긴다
export function markMoveoutCalc(now: Date = new Date()): void {
  try {
    sessionStorage.setItem(MOVEOUT_CALC_MARK_KEY, now.toISOString());
  } catch {
    // 저장소에 쓰지 못하면 표지를 남기지 않는다
  }
}

// 표지가 있고 now 와 30분 안이면 true. 표지를 지우지 않는다
export function hasRecentMoveoutCalc(now: Date = new Date()): boolean {
  try {
    const marked = sessionStorage.getItem(MOVEOUT_CALC_MARK_KEY);
    if (marked === null) return false;
    const elapsed = now.getTime() - Date.parse(marked);
    return elapsed >= 0 && elapsed <= MOVEOUT_REFERRAL_TTL_MS;
  } catch {
    return false;
  }
}

// moveoutParams(input) 에 span 을 더한 값
export function moveoutCalcParams(
  input: MoveoutInput,
  result: MoveoutResult,
): {
  basis: MoveoutBasis;
  utility: MoveoutUtilityChoice;
  day_rule?: DayRule;
  span: MoveoutSpan;
} {
  return { ...moveoutParams(input), span: result.span };
}
