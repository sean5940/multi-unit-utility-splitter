import type { MoveoutResult } from "./moveout";

export const MOVEOUT_REFERENCE_NOTE =
  "사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다.";
export const MOVEOUT_PATH = "/moveout";

// 퇴실 정산 안내 문자. 줄은 '\n' 으로 잇고 끝 두 줄은 MOVEOUT_REFERENCE_NOTE 와 '계산한 곳 <pageUrl>' 이다
// 스텁: 안내 문자 구현 task 가 채운다
export function buildMoveoutNotice(
  _result: MoveoutResult,
  _pageUrl: string,
): string {
  return "";
}

// siteUrl 이 있으면 new URL(MOVEOUT_PATH, siteUrl).toString(), 없으면 null
// 스텁: 안내 문자 구현 task 가 채운다
export function moveoutPageUrl(_siteUrl: string | undefined): string | null {
  return null;
}
