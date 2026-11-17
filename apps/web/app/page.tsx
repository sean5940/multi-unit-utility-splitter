import type { Metadata } from "next";
import { SettlementScreen } from "../components/settlement/settlement-screen";
import { SITE_NAME, siteUrl } from "../lib/site";

const TITLE = `${SITE_NAME} - 호실별 전기·수도 요금 나누기 계산기`;
const DESCRIPTION =
  "고지서 총액과 호실 계량기 눈금을 넣으면 사용량 비례·균등·공용분 분리 가운데 고른 방식으로 호실별 전기·수도 요금을 나눠 줍니다. 무료로 4호실까지 쓸 수 있습니다.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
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

// FAQ 답은 화면 문구와 ADR-0001 2절의 계산 규칙에 적힌 사실만 쓴다
const FAQ = [
  {
    question: "사용량 비례는 어떻게 나누나요?",
    answer:
      "호실마다 이번 달 눈금에서 지난달 눈금을 뺀 사용량을 구하고, 호실 사용량 합에서 그 호실이 차지하는 비율대로 고지서 총액을 나눕니다.",
  },
  {
    question: "균등은 어떻게 나누나요?",
    answer:
      "고지서 총액을 호실 수로 똑같이 나눕니다. 사용량 비율은 근거로 함께 보여 줍니다.",
  },
  {
    question: "공용분 분리는 어떻게 나누나요?",
    answer:
      "고지서 사용량에서 호실 사용량 합을 뺀 만큼을 공용 사용량으로 봅니다. 총액에서 공용 사용량 몫인 공용분 금액은 호실 수로 똑같이 나누고, 나머지 금액은 호실 사용량 비율로 나눕니다.",
  },
  {
    question: "나누고 남는 원 단위는 어느 호실이 내나요?",
    answer:
      "원 단위 아래는 버리고, 버려서 생긴 나머지 원은 사용량이 가장 큰 호실(같으면 목록 앞 호실)에 더해 호실 금액의 합을 고지서 총액과 맞춥니다.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: SITE_NAME,
      url: `${siteUrl()}/`,
      description: `${DESCRIPTION} 사설 계량기 눈금으로 나눈 참고 금액입니다.`,
      applicationCategory: "UtilitiesApplication",
      inLanguage: "ko",
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

export default function SettlementPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // 본문에 </script> 가 끼어도 태그가 닫히지 않게 < 를 유니코드 이스케이프로 바꾼다
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="mx-auto w-full max-w-content px-4 pt-6 pb-8">
        <SettlementScreen />
      </main>
    </>
  );
}
