import { SITE_NAME, siteUrl } from "../../lib/site";

export const dynamic = "force-static";

// 서비스 설명은 첫 화면 문구와 같은 사실만 적는다
export function GET(): Response {
  const body = `# ${SITE_NAME}

> 한 건물의 호실별 전기·수도 요금을 계량기 눈금으로 나눠 주는 웹 계산기입니다. 고지서 총액과 호실 눈금을 넣으면 호실별 금액이 나옵니다.

사설 계량기 눈금으로 나눈 참고 금액입니다.

## 배분 방식

- 사용량 비례: 호실 사용량의 비율대로 고지서 총액을 나눕니다.
- 균등: 고지서 총액을 호실 수로 똑같이 나눕니다.
- 공용분 분리: 고지서 사용량에서 호실 사용량 합을 뺀 공용분을 호실마다 같은 금액으로 나눠 더합니다.

나누고 남는 원 단위는 사용량이 가장 큰 호실이 받아서 호실 금액의 합이 고지서 총액과 같습니다.

## 쓰는 법

- 호실은 무료로 4호실까지 쓸 수 있습니다.
- 계산은 이 브라우저 안에서만 이뤄지고 호실 이름과 눈금은 서버로 보내지 않습니다.

## 주소

- 계산 화면: ${siteUrl()}/
- 구독 안내: ${siteUrl()}/pricing
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
