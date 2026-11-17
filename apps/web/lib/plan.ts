export type Plan = "monthly" | "yearly";

// 스텁: 주소의 plan 값 읽기와 가격 화면 주소 만들기는 TASK-2 가 채운다
export function parsePlan(_value: string | null): Plan | null {
  return null;
}

export function pricingHref(_plan: Plan): string {
  return "/pricing";
}
