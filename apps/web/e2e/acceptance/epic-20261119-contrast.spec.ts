import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  K,
  K8,
  VIEWPORT_PHONE,
  byKey,
  clickVisible,
  computeBaseInput,
  contrastRatio,
  copyNoticeCard,
  denyClipboardWrite,
  fillVisible,
  focusRingOf,
  newScreenContext,
  openNoticeWithBase,
  parseColor,
  readStyle,
  rejectConsent,
  sampleVisibleText,
  surfaceColorOf,
  surfaceFromChain,
  type TextSample,
} from "../support/app";

// 글자 대비·입력 칸 경계·포커스 링만 본다. 기대 색은 적지 않고 대비값만 견준다(ui_lint 가 e2e 의 색 글자를 훑는다).
// 앞 시험과 같이 한 워커에서 차례로 돌리고, 앞 시험이 져도 뒤 시험이 건너뛰어지지 않게 "default" 로 둔다
test.describe.configure({ mode: "default" });

const MIN_TEXT_CONTRAST = 4.5;
const MIN_EDGE_CONTRAST = 3;
const RING_PX = "2px";

// 이번 달 눈금을 지난달(1000)보다 작게 넣어 눈금 오류를 띄운다
const READING_BELOW_PREV = "500";
const VALID_EMAIL = "tester@example.com";
const INVALID_EMAIL = "abc@";

// 주 버튼 글자와 오류 문장은 본문·보조 글자 집합을 셀 때 뺀다
const ROLE_KEYS: string[] = [
  K.noticeOpen,
  K.noticePrint,
  K.preregSubmit,
  K.readingError,
  K.noticeCopyError,
  K.preregError,
];

function describeSample(sample: TextSample, ratio: number): string {
  return `${sample.key || "(키 없음)"} | ${sample.tag} | ${sample.text.slice(0, 20)} | 대비 ${ratio.toFixed(2)}`;
}

// (가) 보이는 글자 전부가 놓인 면과 4.5 이상이고, 그 상태의 주 버튼 글자나 오류 문장과
// 본문·보조 글자가 표집에 들었는지 본다
async function expectTextContrast(
  label: string,
  page: Page,
  requiredKey: string,
): Promise<void> {
  const samples = await sampleVisibleText(page);
  expect(samples.length, `${label} 보이는 글자 요소 수`).toBeGreaterThan(0);

  const tooLow = samples.flatMap((sample) => {
    const ratio = contrastRatio(
      parseColor(sample.color).channels,
      surfaceFromChain(sample.chain),
    );
    return ratio >= MIN_TEXT_CONTRAST ? [] : [describeSample(sample, ratio)];
  });
  expect(tooLow, `${label} 대비 ${MIN_TEXT_CONTRAST} 미만 글자`).toEqual([]);

  expect(
    samples.some((sample) => sample.key === requiredKey),
    `${label} 표집에 ${requiredKey} 글자`,
  ).toBe(true);
  const plainColors = new Set(
    samples
      .filter((sample) => !ROLE_KEYS.includes(sample.key))
      .map((sample) => sample.color),
  );
  expect(
    plainColors.size,
    `${label} 본문·보조 글자 색이 둘 이상`,
  ).toBeGreaterThanOrEqual(2);
}

// (나) 칸의 위쪽 테두리 색이 칸 바깥 면과 3 이상이다
async function expectBorderContrast(
  label: string,
  field: Locator,
): Promise<void> {
  await expect(field, `${label} 보임`).toBeVisible();
  const style = await readStyle(field, ["borderTopColor"]);
  const outer = await surfaceColorOf(field, { outer: true });
  const ratio = contrastRatio(
    parseColor(style.borderTopColor ?? "").channels,
    outer,
  );
  expect(ratio, `${label} 테두리와 바깥 면의 대비`).toBeGreaterThanOrEqual(
    MIN_EDGE_CONTRAST,
  );
}

// (나) 숫자 칸은 라이트에서 칸 바탕과 바깥 면을, 다크에서 1px 이상 테두리와 바깥 면을 견준다
async function expectNumberFieldEdge(
  label: string,
  scheme: "light" | "dark",
  field: Locator,
): Promise<void> {
  await expect(field, `${label} 보임`).toBeVisible();
  const style = await readStyle(field, [
    "backgroundColor",
    "borderTopColor",
    "borderTopWidth",
  ]);
  const outer = await surfaceColorOf(field, { outer: true });
  if (scheme === "light") {
    const ratio = contrastRatio(
      parseColor(style.backgroundColor ?? "").channels,
      outer,
    );
    expect(ratio, `${label} 칸 바탕과 바깥 면의 대비`).toBeGreaterThanOrEqual(
      MIN_EDGE_CONTRAST,
    );
    return;
  }
  expect(
    Number.parseFloat(style.borderTopWidth ?? ""),
    `${label} 테두리 두께`,
  ).toBeGreaterThanOrEqual(1);
  const ratio = contrastRatio(
    parseColor(style.borderTopColor ?? "").channels,
    outer,
  );
  expect(ratio, `${label} 테두리와 바깥 면의 대비`).toBeGreaterThanOrEqual(
    MIN_EDGE_CONTRAST,
  );
}

// (다) 포커스 링이 있고 두께·간격이 2px 이며 링 색이 바깥 면과 3 이상이다
async function expectFocusRing(
  label: string,
  page: Page,
  target: Locator,
): Promise<void> {
  await expect(target, `${label} 보임`).toBeVisible();
  const ring = await focusRingOf(page, target);
  expect(ring.style, `${label} 포커스 링 outlineStyle`).not.toBe("none");
  expect(ring.style, `${label} 포커스 링 outlineStyle 읽기`).not.toBe("");
  expect(ring.width, `${label} 포커스 링 두께`).toBe(RING_PX);
  expect(ring.offset, `${label} 포커스 링 간격`).toBe(RING_PX);
  const ratio = contrastRatio(
    parseColor(ring.color).channels,
    surfaceFromChain(ring.chain.slice(1)),
  );
  expect(ratio, `${label} 포커스 링과 바깥 면의 대비`).toBeGreaterThanOrEqual(
    MIN_EDGE_CONTRAST,
  );
}

test("TC-epic-20261119-002 세 화면의 글자는 두 테마에서 놓인 면과 4.5:1 이상이고 입력 칸 경계와 포커스 링은 3:1 이상이다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  for (const scheme of ["light", "dark"] as const) {
    const { context, page } = await newScreenContext(browser, {
      viewport: VIEWPORT_PHONE,
      colorScheme: scheme,
    });
    await denyClipboardWrite(context);
    await rejectConsent(page);

    // 상태 1: 정산 입력 화면에서 기준 입력을 계산한 뒤
    const input = `${scheme} 정산 입력`;
    await computeBaseInput(page);
    const billTotal = byKey(page, K.billTotal).first();
    const firstCurr = byKey(page, K.unitCurr).first();
    const noticeOpen = byKey(page, K.noticeOpen).first();
    await expectTextContrast(input, page, K.noticeOpen);
    await expectBorderContrast(`${input} 총액 칸`, billTotal);
    await expectNumberFieldEdge(
      `${input} 첫 호실 이번 달 칸`,
      scheme,
      firstCurr,
    );
    await expectFocusRing(`${input} 총액 칸`, page, billTotal);
    await expectFocusRing(`${input} 첫 호실 이번 달 칸`, page, firstCurr);
    await expectFocusRing(`${input} 안내문 만들기`, page, noticeOpen);
    const siteName = byKey(page, K8.siteName);
    await expect(siteName, `${input} 서비스 이름 링크 개수`).toHaveCount(1);
    await expectFocusRing(`${input} 서비스 이름`, page, siteName);

    // 상태 2: 셋째 호실 이번 달 눈금이 지난달보다 작아 눈금 오류가 보일 때
    const reading = `${scheme} 눈금 오류`;
    const thirdCurr = byKey(byKey(page, K.unitRow).nth(2), K.unitCurr);
    await fillVisible(thirdCurr, READING_BELOW_PREV);
    await thirdCurr.blur();
    await expect(
      byKey(page, K.readingError).first(),
      `${reading} 문장 보임`,
    ).toBeVisible();
    await expectTextContrast(reading, page, K.readingError);

    // 상태 3: 기준 입력으로 만든 안내문 화면
    const notice = `${scheme} 안내문`;
    await openNoticeWithBase(page);
    await expectTextContrast(notice, page, K.noticePrint);
    await expectFocusRing(
      `${notice} 인쇄`,
      page,
      byKey(page, K.noticePrint).first(),
    );

    // 상태 4: 클립보드 쓰기가 거절돼 복사 실패 문장이 보일 때
    const copyFail = `${scheme} 안내문 복사 실패`;
    await copyNoticeCard(page, 0);
    await expect(
      byKey(page, K.noticeCopyError).first(),
      `${copyFail} 문장 보임`,
    ).toBeVisible();
    await expectTextContrast(copyFail, page, K.noticeCopyError);

    // 상태 5: 가격 화면. 신청 버튼이 눌리는 상태로 만들려고 형식이 맞는 이메일을 넣는다
    const pricing = `${scheme} 가격`;
    await page.goto("/pricing");
    const email = byKey(page, K.preregEmail).first();
    const submit = byKey(page, K.preregSubmit).first();
    await fillVisible(email, VALID_EMAIL);
    await expect(submit, `${pricing} 출시 알림 신청 활성`).toBeEnabled();
    await expectTextContrast(pricing, page, K.preregSubmit);
    await expectBorderContrast(`${pricing} 이메일 칸`, email);
    await expectFocusRing(`${pricing} 이메일 칸`, page, email);
    await expectFocusRing(`${pricing} 출시 알림 신청`, page, submit);

    // 상태 6: 형식이 틀린 이메일로 신청해 이메일 오류가 보일 때
    const preregError = `${scheme} 가격 이메일 오류`;
    await fillVisible(email, INVALID_EMAIL);
    await clickVisible(submit);
    await expect(
      byKey(page, K.preregError).first(),
      `${preregError} 문장 보임`,
    ).toBeVisible();
    await expectTextContrast(preregError, page, K.preregError);

    await context.close();
  }
});
