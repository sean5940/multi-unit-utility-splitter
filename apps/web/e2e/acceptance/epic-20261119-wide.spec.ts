import { expect, test, type Locator } from "@playwright/test";
import {
  K,
  K7,
  K8,
  PRICING_BACK_KEY,
  VIEWPORT_PHONE,
  VIEWPORT_WIDE,
  boxesOf,
  byKey,
  computeBaseInput,
  documentOrderHolds,
  goToNotice,
  longestLineLengths,
  openRejected,
  pageFitsWidth,
  spanOf,
  type Box,
} from "../support/app";

// 폭 1280 배치만 본다. 색·고정 여부·동의 띠 배치(data-consent)는 단언하지도 기다리지도 않는다.
// 지금 화면에서도 잴 수 있는 것(앞 증분 Key)을 먼저 두고, 이번 에픽 Key 가 필요한 단언은
// 그 요소가 하나인지 먼저 본 뒤 뒤에 둔다.
// 앞 시험과 같이 한 워커에서 차례로 돌리고, 앞 시험이 져도 뒤 시험이 건너뛰어지지 않게 "default" 로 둔다
test.describe.configure({ mode: "default" });

const MIN_CONTENT_SPAN = 768;
const MAX_LEFT_GAP = 1;
const MAX_LINE_CHARS = 80;

const MIDMONTH_DOOR_TEXT = "달 중간 입주·퇴실 날짜 반영 구독·출시 예정";
const NOTICE_OPEN_TEXT = "안내문 만들기";

// 가격 화면 내용 요소의 Key 접두(2차 가격 화면 Key 끝 이름만 뗀 앞부분)
const PRICING_KEY_PREFIX = K.planMonthly.slice(
  0,
  K.planMonthly.lastIndexOf(".") + 1,
);

// 첫 요소의 왼쪽 선. 요소가 없으면 NaN 이라 뒤 비교가 예외가 아니라 실패로 끝난다
async function leftOf(locator: Locator): Promise<number> {
  const [box] = await boxesOf(locator);
  return box?.left ?? NaN;
}

// 서비스 이름과 화면 제목(또는 돌아가기 링크)의 왼쪽 선 차가 1 이하인지 본다
async function expectSameLeft(
  label: string,
  siteName: Locator,
  other: Locator,
): Promise<void> {
  const gap = Math.abs((await leftOf(siteName)) - (await leftOf(other)));
  expect(gap, `${label} 왼쪽 선 차`).toBeLessThanOrEqual(MAX_LEFT_GAP);
}

// 잰 줄이 있고 가장 긴 줄이 80자 미만인지 본다. 하나도 못 쟀으면 80 미만이 거저 참이 되지 않게 먼저 거른다
function expectShortLines(label: string, lengths: number[]): void {
  expect(lengths.length, `${label} 잰 요소 수`).toBeGreaterThan(0);
  expect(Math.max(...lengths), `${label} 잰 줄 길이`).toBeGreaterThan(0);
  expect(Math.max(...lengths), `${label} 가장 긴 줄의 글자 수`).toBeLessThan(
    MAX_LINE_CHARS,
  );
}

test("TC-epic-20261119-003 폭 1280 정산 입력 화면은 내용이 768px 이상에 걸치고 머리줄과 본문의 왼쪽 선이 같으며 폰과 같은 순서로 주 행동이 스크롤 없이 보인다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const { context, page } = await openRejected(browser, {
    viewport: VIEWPORT_WIDE,
  });
  await computeBaseInput(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(
    await page.evaluate(() => window.scrollY),
    "맨 위로 스크롤한 위치",
  ).toBe(0);

  // 앞 증분 Key 로 지금도 재는 것: 가로 넘침·문서 순서·입구 글·주 버튼 위치
  expect(await pageFitsWidth(page), "가로 넘침 없음").toBe(true);
  const door = byKey(page, K7.door);
  const noticeOpen = byKey(page, K.noticeOpen).first();
  const order = [
    byKey(page, K.billTotal),
    byKey(page, K.unitRow),
    door,
    noticeOpen,
  ];
  expect(
    await documentOrderHolds(page, order),
    "폭 1280 문서 순서(총액, 첫 호실, 달 중간 입구, 안내문 만들기)",
  ).toBe(true);
  await expect(door, "달 중간 입구 개수").toHaveCount(1);
  await expect(door, "달 중간 입구 글").toHaveText(MIDMONTH_DOOR_TEXT);
  await expect(noticeOpen, "안내문 만들기 보임").toBeVisible();
  await expect(noticeOpen, "안내문 만들기 글").toHaveText(NOTICE_OPEN_TEXT);
  const [openBox] = await boxesOf(noticeOpen);
  expect(openBox?.top, "안내문 만들기 위쪽").toBeGreaterThanOrEqual(0);
  expect(openBox?.bottom, "안내문 만들기 아래쪽").toBeLessThanOrEqual(
    VIEWPORT_WIDE.height,
  );

  // 같은 컨텍스트의 새 페이지를 폰 폭으로 바꿔 같은 입력을 계산하면 순서가 같다
  const narrow = await context.newPage();
  await narrow.setViewportSize(VIEWPORT_PHONE);
  await narrow.goto("/");
  await computeBaseInput(narrow);
  expect(
    await documentOrderHolds(narrow, [
      byKey(narrow, K.billTotal),
      byKey(narrow, K.unitRow),
      byKey(narrow, K7.door),
      byKey(narrow, K.noticeOpen),
    ]),
    "폭 375 문서 순서(총액, 첫 호실, 달 중간 입구, 안내문 만들기)",
  ).toBe(true);

  // 이번 에픽 Key 가 필요한 것: 내용 틀 안 폭과 머리줄·본문의 왼쪽 선
  const content = byKey(page, K8.content01);
  await expect(content, "정산 입력 내용 틀 개수").toHaveCount(1);
  const title = byKey(content, K8.screenTitle01);
  await expect(title, "정산 입력 화면 제목 개수").toHaveCount(1);
  await expect(byKey(content, K.unitRow), "틀 안 호실 줄 수").toHaveCount(3);
  const contentBoxes: Box[] = [
    ...(await boxesOf(title)),
    ...(await boxesOf(byKey(content, K.billTotal).first())),
    ...(await boxesOf(byKey(content, K.unitRow))),
    ...(await boxesOf(byKey(content, K7.door))),
  ];
  expect(
    spanOf(contentBoxes),
    "내용 요소가 걸친 가로 폭",
  ).toBeGreaterThanOrEqual(MIN_CONTENT_SPAN);
  const siteName = byKey(page, K8.siteName);
  await expect(siteName, "서비스 이름 링크 개수").toHaveCount(1);
  await expectSameLeft("서비스 이름과 화면 제목", siteName, title);

  await context.close();
});

test("TC-epic-20261119-004 폭 1280 안내문·가격 화면은 내용이 768px 이상에 걸치고 왼쪽 선이 같으며 가로 넘침이 없고 문단 한 줄이 80자 미만이다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const { context, page } = await openRejected(browser, {
    viewport: VIEWPORT_WIDE,
  });
  await computeBaseInput(page);
  await goToNotice(page);

  // 안내문 화면. 앞 증분 Key 로 지금도 재는 것: 카드 폭·가로 넘침·본문 줄 길이
  const cards = byKey(page, K.noticeCard);
  await expect(cards, "안내문 카드 수").toHaveCount(3);
  await expect(cards.first(), "첫 안내문 카드 보임").toBeVisible();
  expect(
    spanOf(await boxesOf(cards)),
    "안내문 카드 셋이 걸친 가로 폭",
  ).toBeGreaterThanOrEqual(MIN_CONTENT_SPAN);
  expect(await pageFitsWidth(page), "안내문 가로 넘침 없음").toBe(true);
  // 카드 안에서 버튼·링크·입력창 밖이고 글자 노드를 직접 가진 요소가 안내문 본문 글 덩어리다
  const noticeChunks = cards.locator(
    "xpath=.//*[not(ancestor-or-self::button or ancestor-or-self::a or ancestor-or-self::textarea)][text()[normalize-space()]]",
  );
  expectShortLines(
    "안내문 본문 글 덩어리",
    await longestLineLengths(noticeChunks),
  );
  const noticeBack = byKey(page, K.noticeBack).first();
  await expect(noticeBack, "안내문 돌아가기 링크 보임").toBeVisible();

  // 이번 에픽 Key 가 필요한 것: 왼쪽 선 정렬과 내용 틀 안 문단 줄 길이
  const noticeSiteName = byKey(page, K8.siteName);
  await expect(noticeSiteName, "안내문 서비스 이름 링크 개수").toHaveCount(1);
  const noticeTitle = byKey(page, K8.screenTitle02);
  await expect(noticeTitle, "안내문 화면 제목 개수").toHaveCount(1);
  await expectSameLeft(
    "안내문 서비스 이름과 화면 제목",
    noticeSiteName,
    noticeTitle,
  );
  await expectSameLeft(
    "안내문 서비스 이름과 돌아가기",
    noticeSiteName,
    noticeBack,
  );
  const noticeContent = byKey(page, K8.content02);
  await expect(noticeContent, "안내문 내용 틀 개수").toHaveCount(1);
  expectShortLines(
    "안내문 내용 틀 안 문단",
    await longestLineLengths(noticeContent.locator("p")),
  );

  // 가격 화면. 먼저 지금도 재는 것: 가로 넘침
  await page.goto("/pricing");
  const pricingBack = byKey(page, PRICING_BACK_KEY).first();
  await expect(pricingBack, "가격 돌아가기 링크 보임").toBeVisible();
  expect(await pageFitsWidth(page), "가격 가로 넘침 없음").toBe(true);

  // 이번 에픽 Key 가 필요한 것: 내용 틀 안 폭·왼쪽 선·문단 줄 길이
  const pricingContent = byKey(page, K8.content03);
  await expect(pricingContent, "가격 내용 틀 개수").toHaveCount(1);
  const pricingBoxes = (
    await boxesOf(
      pricingContent.locator(`[data-ux-key^="${PRICING_KEY_PREFIX}"]`),
    )
  ).filter((box) => box.width > 0);
  expect(
    spanOf(pricingBoxes),
    "가격 내용 요소가 걸친 가로 폭",
  ).toBeGreaterThanOrEqual(MIN_CONTENT_SPAN);
  const pricingSiteName = byKey(page, K8.siteName);
  await expect(pricingSiteName, "가격 서비스 이름 링크 개수").toHaveCount(1);
  const pricingTitle = byKey(page, K8.screenTitle03);
  await expect(pricingTitle, "가격 화면 제목 개수").toHaveCount(1);
  await expectSameLeft(
    "가격 서비스 이름과 화면 제목",
    pricingSiteName,
    pricingTitle,
  );
  await expectSameLeft(
    "가격 서비스 이름과 돌아가기",
    pricingSiteName,
    pricingBack,
  );
  expectShortLines(
    "가격 내용 틀 안 문단",
    await longestLineLengths(pricingContent.locator("p")),
  );

  await context.close();
});
