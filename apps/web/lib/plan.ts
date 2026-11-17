export type Plan = "monthly" | "yearly";

// 주소의 plan 값은 두 요금제 이름과 정확히 같을 때만 받는다
export function parsePlan(value: string | null): Plan | null {
  return value === "monthly" || value === "yearly" ? value : null;
}

export function pricingHref(plan: Plan): string {
  return `/pricing?plan=${plan}`;
}

export type PricingSource = "moveout";

// 주소의 source 는 'moveout' 과 정확히 같을 때만 받는다
export function parsePricingSource(value: string | null): PricingSource | null {
  return value === "moveout" ? "moveout" : null;
}

export const MOVEOUT_PRICING_HREF = "/pricing?source=moveout";
