import type { Metadata } from "next";
import Link from "next/link";
import { MoveoutCalculator } from "../../components/moveout-calculator";
import { MoveoutMainLink } from "../../components/moveout-main-link";
import { PageShell } from "../../components/page-shell";
import { moveoutPageUrl } from "../../lib/moveout-notice";
import { MOVEOUT_PRICING_HREF } from "../../lib/plan";
import { SITE_NAME, siteUrl } from "../../lib/site";
import { uxKeys } from "../../lib/ux-keys";

const HEADING = "퇴실 공과금 일할 계산기";
// 동의 띠 끝 문장. 퇴실 계산 값은 저장하지 않는다.
// 서버 부품이 "use client" 모듈의 상수를 가져오면 값이 아니라 참조가 와서 이 파일에 둔다
const CONSENT_DATA_NOTE =
  "퇴실 계산에 넣은 값은 저장하지 않고 이 기기 밖으로 보내지 않습니다.";
const TITLE = `퇴실 공과금 일할 계산기 | ${SITE_NAME}`;
const DESCRIPTION =
  "달 중간에 나가는 호실의 전기·수도 몫을 사설 계량기 눈금이나 거주 일수로 나눠 계산하고 퇴실 정산 안내 문자를 복사합니다.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/moveout" },
  // 페이지 openGraph 는 상위 값을 통째로 덮으므로 첫 화면과 같은 그림을 다시 적는다
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/moveout",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} 계량기 숫자창`,
      },
    ],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: HEADING,
  url: `${siteUrl()}/moveout`,
  description: DESCRIPTION,
  applicationCategory: "UtilitiesApplication",
  inLanguage: "ko",
};

const linkClass =
  "inline-flex min-h-11 items-center rounded-control font-medium text-ink underline underline-offset-4";

export default function MoveoutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // 본문에 </script> 가 끼어도 태그가 닫히지 않게 < 를 유니코드 이스케이프로 바꾼다
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PageShell consentNote={CONSENT_DATA_NOTE}>
        {/* 3·4차 배치 그대로 30rem 한 열이다. 머리줄과 왼쪽 선을 맞추려고 가운데 두지 않는다 */}
        <div className="max-w-moveout">
          <header>
            <h1 className="text-title font-bold">{HEADING}</h1>
            <p className="mt-2 text-body break-keep text-ink-muted">
              달 중간에 나가는 호실 하나의 전기·수도 몫을 사설 계량기 눈금이나
              거주 일수로 나눕니다.
            </p>
            <p className="mt-1 text-body break-keep text-ink-muted">
              매달 여러 호실을 나눈다면 <MoveoutMainLink />
            </p>
          </header>

          <MoveoutCalculator
            pageUrl={moveoutPageUrl(
              process.env.SDLC_SITE_URL ?? process.env.SITE_BASE_URL,
            )}
          />

          <div className="mt-8 border-t border-divider pt-6">
            <p
              data-ux-key={uxKeys.multiUnitUtilitySplitterI301SubNotice}
              className="text-body break-keep text-ink"
            >
              본 정산표 안에서 여러 호실의 입주·퇴실 날짜를 반영하는 기능은 월
              4,900원·연 39,000원 구독으로 출시 예정입니다.
            </p>
            <Link
              href={MOVEOUT_PRICING_HREF}
              data-ux-key={uxKeys.multiUnitUtilitySplitterI301PricingLink}
              className={`mt-1 text-body ${linkClass}`}
            >
              구독 안내 보기
            </Link>
          </div>

          <section aria-labelledby="moveout-method" className="mt-6">
            <h2 id="moveout-method" className="text-section font-bold">
              계산 방법
            </h2>
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-body break-keep text-ink">
              <li>
                눈금: 지난 고지서 총액을 지난 고지서 사용량으로 나눠 단가를
                내고, 지난 정산 눈금부터 퇴실일 눈금까지 쓴 양에 곱합니다.
              </li>
              <li>
                거주 일수: 이 호실 한 달 몫에 거주 일수를 곱하고 기준 일수로
                나눕니다. 시작일과 퇴실일을 모두 셉니다. 기간이 앞 달부터
                이어지면 달마다 나눠 계산하고 더합니다.
              </li>
              <li>
                원 단위 아래는 버립니다. 누진 요금과 기본요금 차이는 반영하지
                않습니다.
              </li>
              <li>
                30일 고정 기준에서는 한 달 구간의 몫이 한 달 몫을 넘지 않게
                묶습니다.
              </li>
            </ul>
          </section>
        </div>
      </PageShell>
    </>
  );
}
