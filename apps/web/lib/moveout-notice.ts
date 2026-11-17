import { formatWon } from "./format";
import {
  utilityUnit,
  type DayRule,
  type DaySegment,
  type MoveoutResult,
  type UtilityShare,
} from "./moveout";

export const MOVEOUT_REFERENCE_NOTE =
  "사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다.";
export const MOVEOUT_PATH = "/moveout";
export const FIXED30_CAP_NOTE =
  "30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다.";

const UTILITY_LABEL = { electric: "전기", water: "수도" } as const;

function shareLines(share: UtilityShare, dayRule: DayRule | null): string[] {
  const label = UTILITY_LABEL[share.utility];
  if (share.kind === "meter") {
    const unit = utilityUnit(share.utility);
    return [
      `${label} 눈금 기준`,
      `지난 고지서 ${formatWon(share.billTotal)}·${share.billUsage}${unit}, 단가 ${formatWon(share.unitPriceWon)}/${unit}`,
      `눈금 ${share.prev}→${share.moveout}, 사용량 ${share.usage}${unit}`,
    ];
  }
  const rule = dayRule === "fixed30" ? "30일 고정" : "당월 일수";
  const head = `${label} 거주 일수 기준(${rule})`;
  if (share.span === "two_month") {
    return [
      head,
      `한 달 몫 ${formatWon(share.monthShare)}, 거주 ${share.occupiedDays}일(${share.startDate}~${share.moveoutDate})`,
      ...share.segments.map(
        (segment) =>
          `${segmentBasisLabel(segment)} ${formatWon(segment.amount)}`,
      ),
    ];
  }
  return [
    head,
    `한 달 몫 ${formatWon(share.monthShare)}, 거주 ${share.occupiedDays}일(${share.startDate}~${share.moveoutDate}), 기준 ${share.basisDays}일`,
  ];
}

// 퇴실 정산 안내 문자. 줄은 '\n' 으로 잇고 끝 두 줄은 MOVEOUT_REFERENCE_NOTE 와 '계산한 곳 <pageUrl>' 이다
export function buildMoveoutNotice(
  result: MoveoutResult,
  pageUrl: string,
): string {
  const namePrefix = result.unitName === "" ? "" : `${result.unitName} `;
  const hasBoth = result.shares.length > 1;

  const lines = [`${namePrefix}퇴실 공과금 정산 안내`];
  if (result.span === "two_month") {
    for (const share of result.shares) {
      if (share.kind === "days") {
        lines.push(`일할 시작일 ${share.startDate}`);
        break;
      }
    }
  }
  lines.push(`퇴실일 ${result.moveoutDate}`);
  for (const share of result.shares) {
    lines.push(...shareLines(share, result.dayRule));
    if (hasBoth) {
      lines.push(
        `${UTILITY_LABEL[share.utility]} 몫 ${formatWon(share.amount)}`,
      );
    }
  }
  const totalLabel =
    hasBoth || result.span === "two_month" ? "퇴실 몫 합계" : "퇴실 몫";
  lines.push(`${totalLabel} ${formatWon(result.total)}`);
  if (result.capped) lines.push(FIXED30_CAP_NOTE);
  lines.push(MOVEOUT_REFERENCE_NOTE, `계산한 곳 ${pageUrl}`);
  return lines.join("\n");
}

// '11월 10일 ÷ 30일'
export function segmentBasisLabel(segment: DaySegment): string {
  return `${Number(segment.month.slice(5))}월 ${segment.days}일 ÷ ${segment.basisDays}일`;
}

// siteUrl 이 있으면 new URL(MOVEOUT_PATH, siteUrl).toString(). 없거나 주소가 아니면 null
export function moveoutPageUrl(siteUrl: string | undefined): string | null {
  if (!siteUrl) return null;
  try {
    return new URL(MOVEOUT_PATH, siteUrl).toString();
  } catch {
    return null;
  }
}
