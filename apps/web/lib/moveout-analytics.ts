import type {
  DayRule,
  MoveoutBasis,
  MoveoutInput,
  MoveoutUtilityChoice,
} from "./moveout";

export const MOVEOUT_REFERRAL_KEY = "muus.moveout_ref.v1"; // sessionStorage, 「매달 호실 정산하기」 클릭 시각(ISO)
export const MOVEOUT_REFERRAL_TTL_MS = 1_800_000; // 30분(GA4 세션 제한 시간)

export function markMoveoutReferral(_now?: Date): void {
  // 스텁: 이벤트 구현 task 가 채운다
}

// 표지가 있고 now 와 30분 안이면 true. 결과와 상관없이 표지를 지운다
// 스텁: 이벤트 구현 task 가 채운다
export function consumeMoveoutReferral(_now?: Date): boolean {
  return false;
}

// referrer 호스트가 검색 사이트이고 search 에 utm_medium·gclid 가 없으면 true. referrer 가 비면 false
// 스텁: 이벤트 구현 task 가 채운다
export function isOrganicSearchLanding(
  _referrer: string,
  _search: string,
): boolean {
  return false;
}

// basis 'meter' 면 day_rule 칸이 없다
// 스텁: 이벤트 구현 task 가 채운다
export function moveoutParams(_input: MoveoutInput): {
  basis: MoveoutBasis;
  utility: MoveoutUtilityChoice;
  day_rule?: DayRule;
} {
  return { basis: "meter", utility: "electric" };
}
