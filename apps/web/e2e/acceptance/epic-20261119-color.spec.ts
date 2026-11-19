import { expect, test, type Locator } from "@playwright/test";
import {
  K,
  VIEWPORT_PHONE,
  byKey,
  computeBaseInput,
  fillVisible,
  goToNotice,
  isOutsideOldTeal,
  maxChannelDiff,
  newScreenContext,
  parseColor,
  readStyle,
  rejectConsent,
  type Rgb,
} from "../support/app";

// 색만 본다. 이번 에픽 Key·폭·고정 여부·동의 띠 배치는 단언하지도 기다리지도 않는다.
// 기대 색은 채널 숫자 배열로 둔다(ui_lint 가 e2e 의 색 글자를 훑는다).
// 앞 시험과 같이 한 워커에서 차례로 돌리고, 앞 시험이 져도 뒤 시험이 건너뛰어지지 않게 "default" 로 둔다
test.describe.configure({ mode: "default" });

const PRIMARY_BACKGROUND: Rgb = [240, 190, 0];
const PRIMARY_TEXT: Rgb = [27, 31, 35];
const OLD_LIGHT_BODY: Rgb = [245, 247, 246];
const BODY_BACKGROUND = {
  light: [227, 230, 232],
  dark: [34, 40, 46],
} as const;

// 주 버튼 하나의 바탕이 옛 청록 범위 밖이고 새 노랑이며 글자가 새 먹색인지 본다
async function expectPrimaryButton(
  label: string,
  button: Locator,
): Promise<void> {
  await expect(button, `${label} 보임`).toBeVisible();
  await expect(button, `${label} 활성`).toBeEnabled();
  const style = await readStyle(button, ["backgroundColor", "color"]);
  const background = parseColor(style.backgroundColor ?? "").channels;
  const text = parseColor(style.color ?? "").channels;
  expect(isOutsideOldTeal(background), `${label} 바탕이 옛 청록 범위 밖`).toBe(
    true,
  );
  expect(background, `${label} 바탕 채널`).toEqual(PRIMARY_BACKGROUND);
  expect(text, `${label} 글자 채널`).toEqual(PRIMARY_TEXT);
}

// 화면의 body 바탕이 그 테마의 기대 색이고 라이트에서는 옛 바탕과 충분히 다른지 본다
async function expectBodyBackground(
  label: string,
  scheme: "light" | "dark",
  body: Locator,
): Promise<void> {
  await expect(body, `${label} body 보임`).toBeVisible();
  const style = await readStyle(body, ["backgroundColor"]);
  const background = parseColor(style.backgroundColor ?? "").channels;
  expect(background, `${label} body 바탕 채널`).toEqual(
    BODY_BACKGROUND[scheme],
  );
  if (scheme === "light") {
    expect(
      maxChannelDiff(background, OLD_LIGHT_BODY),
      `${label} body 바탕과 옛 바탕의 채널 차`,
    ).toBeGreaterThan(8);
  }
}

test("TC-epic-20261119-001 세 화면의 주 버튼 바탕이 두 테마 모두 옛 청록 범위 밖이고 라이트 바탕이 옛 회녹색과 다르다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  for (const scheme of ["light", "dark"] as const) {
    const { context, page } = await newScreenContext(browser, {
      viewport: VIEWPORT_PHONE,
      colorScheme: scheme,
    });
    await rejectConsent(page);
    await expect(page.getByText("공과금 정산").first()).toBeVisible();
    await computeBaseInput(page);

    await expectBodyBackground(
      `${scheme} 정산 입력`,
      scheme,
      page.locator("body"),
    );
    await expectPrimaryButton(
      `${scheme} 안내문 만들기`,
      byKey(page, K.noticeOpen),
    );

    await goToNotice(page);
    await expectBodyBackground(
      `${scheme} 안내문`,
      scheme,
      page.locator("body"),
    );
    await expectPrimaryButton(`${scheme} 인쇄`, byKey(page, K.noticePrint));

    await page.goto("/pricing");
    await fillVisible(byKey(page, K.preregEmail), "tester@example.com");
    await expectBodyBackground(`${scheme} 가격`, scheme, page.locator("body"));
    await expectPrimaryButton(
      `${scheme} 출시 알림 신청`,
      byKey(page, K.preregSubmit),
    );
    await context.close();
  }
});
