const WON_FORMAT = new Intl.NumberFormat("ko-KR");

export function formatWon(amount: number): string {
  return `${WON_FORMAT.format(amount)}원`;
}

export function formatRatio(ratioPct: number): string {
  return `${ratioPct.toFixed(1)}%`;
}

export function formatMonth(month: string): string {
  const matched = /^(\d{4})-(\d{2})$/.exec(month);
  if (!matched) return month;
  return `${matched[1]}년 ${Number(matched[2])}월`;
}

// 숫자만 든 문자열에 천 단위 쉼표를 넣는다. 입력 칸 표시용이라 앞자리 0 은 그대로 둔다
export function formatThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// 오늘이 속한 달 'YYYY-MM'. 렌더 순수성 규칙 때문에 Date 는 이 파일에서만 부른다
export function currentMonth(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}`;
}
