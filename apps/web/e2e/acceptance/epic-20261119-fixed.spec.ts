import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  K,
  K3,
  K8,
  VIEWPORT_PHONE,
  boxesIntersect,
  boxesOf,
  byKey,
  clickVisible,
  computeBaseInput,
  controlsOverlappingFixed,
  fixedElements,
  focusSnapshot,
  newScreenContext,
  type Box,
  type FocusSnapshot,
} from "../support/app";

// 폭 375 고정 요소와 포커스 순회만 본다. 색·폭 1280 은 단언하지도 기다리지도 않는다.
// 이번 에픽 Key 요소와 html 의 data-consent 속성은 지금 화면에 없어서, 그 요소나 속성을 기다리는
// 단언을 클릭·입력·재기보다 앞에 둔다(없으면 동작 시간 초과가 아니라 기대 실패로 진다).
// 앞 시험과 같이 한 워커에서 차례로 돌리고, 앞 시험이 져도 뒤 시험이 건너뛰어지지 않게 "default" 로 둔다
test.describe.configure({ mode: "default" });

const MAX_FIXED_HEIGHT = 166;
const MAX_TAB_PRESSES = 120;
const SITE_NAME_TEXT = "호실 공과금 정산기";

// 속성 이름은 lib 를 가져오지 않고 글자로 적는다
const CONSENT_ATTR = "data-consent";

function html(page: Page): Locator {
  return page.locator("html");
}

function scrollPageTo(page: Page, top: number): Promise<void> {
  return page.evaluate(
    (value) => window.scrollTo({ top: value, behavior: "instant" }),
    top,
  );
}

function scrollToEnd(page: Page): Promise<void> {
  return page.evaluate(() =>
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    }),
  );
}

// 첫 요소의 경계 상자 맨 위. 요소가 없으면 NaN 이라 뒤 비교가 예외가 아니라 실패로 끝난다
async function topOf(locator: Locator): Promise<number> {
  const [box] = await boxesOf(locator);
  return box?.top ?? NaN;
}

const FIRST_SCREENS: {
  path: string;
  label: string;
  firstContent: (page: Page) => Locator;
  hasActionBar01: boolean;
}[] = [
  {
    path: "/",
    label: "정산 입력",
    firstContent: (page) => byKey(page, K.billMonth).first(),
    hasActionBar01: true,
  },
  {
    path: "/notice",
    label: "안내문",
    firstContent: (page) => byKey(page, K8.screenTitle02),
    hasActionBar01: false,
  },
  {
    path: "/pricing",
    label: "가격",
    firstContent: (page) => byKey(page, K8.screenTitle03),
    hasActionBar01: false,
  },
];

// 요소가 보이고 뷰포트 안에 온전히 있으며 띠와 겹치지 않는지 본다
async function expectWholeAndClearOfBand(
  label: string,
  locator: Locator,
  bandBoxes: Box[],
): Promise<void> {
  await expect(locator, `${label} 보임`).toBeVisible();
  const [box] = await boxesOf(locator);
  expect(box?.top ?? NaN, `${label} 위쪽`).toBeGreaterThanOrEqual(0);
  expect(box?.bottom ?? NaN, `${label} 아래쪽`).toBeLessThanOrEqual(
    VIEWPORT_PHONE.height,
  );
  expect(box?.left ?? NaN, `${label} 왼쪽`).toBeGreaterThanOrEqual(0);
  expect(box?.right ?? NaN, `${label} 오른쪽`).toBeLessThanOrEqual(
    VIEWPORT_PHONE.width,
  );
  expect(
    box !== undefined && bandBoxes.some((band) => boxesIntersect(box, band)),
    `${label} 가 동의 띠와 겹침`,
  ).toBe(false);
}

test("TC-epic-20261119-005 저장소를 비운 폭 375 첫 화면에서 고정 요소는 높이 합 166px 이하이고 버튼·입력 칸을 덮지 않으며 서비스 이름과 첫 입력 칸·첫 본문 줄이 온전히 보인다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  for (const screen of FIRST_SCREENS) {
    // 화면마다 저장소가 빈 새 컨텍스트다
    const { context, page } = await newScreenContext(browser, {
      viewport: VIEWPORT_PHONE,
    });
    try {
      await page.goto(screen.path);
      await expect(html(page), `${screen.label} 동의 속성`).toHaveAttribute(
        CONSENT_ATTR,
        "pending",
      );
      expect(
        await page.evaluate(() => window.scrollY),
        `${screen.label} 스크롤 위치`,
      ).toBe(0);

      const band = byKey(page, K8.consentBand);
      await expect(band, `${screen.label} 동의 띠 개수`).toHaveCount(1);
      await expect(band, `${screen.label} 동의 띠 보임`).toBeVisible();

      // 고정 요소는 동의 띠 하나이고 높이 합이 166 이하다
      const fixed = await fixedElements(page);
      expect(
        fixed.map((item) => item.key),
        `${screen.label} 고정 요소 키 목록`,
      ).toEqual([K8.consentBand]);
      expect(
        fixed.reduce((sum, item) => sum + item.box.height, 0),
        `${screen.label} 고정 요소 높이 합`,
      ).toBeLessThanOrEqual(MAX_FIXED_HEIGHT);

      // 하단 바는 정산 입력 화면에서만 흐름 안에 있고 나머지 둘에는 없다
      if (screen.hasActionBar01) {
        const bar = byKey(page, K8.actionBar01);
        await expect(bar, "정산 입력 하단 바 개수").toHaveCount(1);
        await expect(bar, "정산 입력 하단 바 위치 방식").toHaveCSS(
          "position",
          "static",
        );
      } else {
        await expect(
          byKey(page, K8.actionBar01),
          `${screen.label} 정산 입력 하단 바 개수`,
        ).toHaveCount(0);
        await expect(
          byKey(page, K8.actionBar02),
          `${screen.label} 안내문 하단 바 개수`,
        ).toHaveCount(0);
      }

      // 뷰포트에 걸친 버튼·입력 칸·링크 가운데 고정 요소와 겹치는 것이 없다
      expect(
        await controlsOverlappingFixed(page),
        `${screen.label} 고정 요소에 덮인 버튼·입력 칸·링크`,
      ).toEqual([]);

      // 서비스 이름과 화면 첫 내용이 뷰포트 안에 온전히 있고 띠와 겹치지 않는다
      const bandBoxes = await boxesOf(band);
      const siteName = byKey(page, K8.siteName);
      await expect(siteName, `${screen.label} 서비스 이름 개수`).toHaveCount(1);
      await expect(siteName, `${screen.label} 서비스 이름 글`).toHaveText(
        SITE_NAME_TEXT,
      );
      await expectWholeAndClearOfBand(
        `${screen.label} 서비스 이름`,
        siteName,
        bandBoxes,
      );
      await expectWholeAndClearOfBand(
        `${screen.label} 첫 내용`,
        screen.firstContent(page),
        bandBoxes,
      );
    } finally {
      await context.close();
    }
  }
});

function describeVisit(visit: FocusSnapshot): string {
  return `${visit.key || visit.tag} (${visit.path})`;
}

test("TC-epic-20261119-006 폭 375 에서 동의에 답하지 않은 채 Tab 으로 끝까지 돌면 포커스 링이 늘 보이고 띠에 가리지 않으며 화면 끝에서 마지막 내용이 하단 고정 요소 위에 있다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const { context, page } = await newScreenContext(browser, {
    viewport: VIEWPORT_PHONE,
  });
  try {
    await page.goto("/");
    // 띠가 없는 화면에서 입력을 시작하면 안 되므로 띠가 먼저 하나 있는지 본다
    const band = byKey(page, K8.consentBand);
    await expect(band, "동의 띠 개수").toHaveCount(1);
    await computeBaseInput(page);

    // 맨 위로 스크롤하고 body 에 포커스를 둔 뒤 Tab 을 되풀이한다.
    // 순회 중에는 단언하지 않고 방문 기록만 모은다
    await page.evaluate(() => {
      document.body.tabIndex = -1;
      document.body.focus();
      document.body.removeAttribute("tabindex");
    });
    await scrollPageTo(page, 0);
    const visits: FocusSnapshot[] = [];
    let stopReason: "body 로 돌아옴" | "처음 요소 재방문" | "상한 120번" =
      "상한 120번";
    for (let press = 0; press < MAX_TAB_PRESSES; press += 1) {
      await page.keyboard.press("Tab");
      const visit = await focusSnapshot(page, K8.consentBand);
      if (visit.isBody) {
        stopReason = "body 로 돌아옴";
        break;
      }
      if (visits.length > 0 && visit.path === visits[0]?.path) {
        stopReason = "처음 요소 재방문";
        break;
      }
      visits.push(visit);
    }

    const visitedKeys = visits.map((visit) => visit.key);
    const visitNote = `Tab 방문 ${visits.length}곳, 끊긴 이유 ${stopReason}`;
    expect(visitedKeys, `안내문 만들기 방문 (${visitNote})`).toContain(
      K.noticeOpen,
    );
    expect(visitedKeys, `퇴실 링크 방문 (${visitNote})`).toContain(
      K3.moveoutLink,
    );
    expect(
      visits
        .filter(
          (visit) =>
            visit.outlineStyle === "none" ||
            !(parseFloat(visit.outlineWidth) > 0),
        )
        .map(describeVisit),
      "포커스 링이 없는 요소",
    ).toEqual([]);
    expect(
      visits
        .filter(
          (visit) =>
            !visit.inBand &&
            visit.fixedBoxes.some((box) => boxesIntersect(visit.box, box)),
        )
        .map(describeVisit),
      "고정 요소에 가린 요소",
    ).toEqual([]);

    // 끝까지 내리면 fixed 요소가 없고 하단 바는 흐름 안이며 마지막 내용이 아래쪽 고정 요소 위에 있다
    await scrollToEnd(page);
    const fixedAtEnd = await fixedElements(page);
    expect(
      fixedAtEnd
        .filter((item) => item.position === "fixed")
        .map((item) => item.key || item.tag),
      "끝에서 position 이 fixed 인 요소",
    ).toEqual([]);
    const bar = byKey(page, K8.actionBar01);
    await expect(bar, "정산 입력 하단 바 개수").toHaveCount(1);
    await expect(bar, "답하기 전 하단 바 위치 방식").toHaveCSS(
      "position",
      "static",
    );
    const moveoutLink = byKey(page, K3.moveoutLink).first();
    await expect(moveoutLink, "퇴실 링크 보임").toBeVisible();
    const lowerFixedTops = fixedAtEnd
      .filter((item) => item.box.top > VIEWPORT_PHONE.height / 2)
      .map((item) => item.box.top);
    expect(
      (await boxesOf(moveoutLink))[0]?.bottom ?? NaN,
      "끝에서 퇴실 링크 아래쪽",
    ).toBeLessThanOrEqual(Math.min(Infinity, ...lowerFixedTops));

    // 스크롤 300 에서 거절하면 띠가 사라지고 하단 바가 고정되며 호실 줄이 제자리에 있다
    await scrollPageTo(page, 300);
    expect(
      await page.evaluate(() => window.scrollY),
      "스크롤 300 으로 옮긴 위치",
    ).toBeGreaterThan(0);
    const firstRow = byKey(page, K.unitRow).first();
    await expect(firstRow, "첫 호실 줄 보임").toBeVisible();
    const topBefore = await topOf(firstRow);
    await clickVisible(byKey(page, K.consentReject));
    await expect(html(page), "거절 뒤 동의 속성").toHaveAttribute(
      CONSENT_ATTR,
      "decided",
    );
    await expect(band, "거절 뒤 동의 띠 개수").toHaveCount(0);
    await expect(bar, "거절 뒤 하단 바 위치 방식").toHaveCSS(
      "position",
      "fixed",
    );
    await expect
      .poll(async () => Math.abs((await topOf(firstRow)) - topBefore), {
        message: "거절 전후 첫 호실 줄 위쪽 차",
      })
      .toBeLessThanOrEqual(1);

    // 거절 뒤 끝까지 내리면 퇴실 링크가 고정된 하단 바 위에 있다
    await scrollToEnd(page);
    await expect
      .poll(
        async () => {
          const link = (await boxesOf(moveoutLink))[0];
          const fixedBar = (await boxesOf(bar))[0];
          return link && fixedBar ? fixedBar.top - link.bottom : NaN;
        },
        { message: "끝에서 하단 바 위쪽과 퇴실 링크 아래쪽의 차" },
      )
      .toBeGreaterThanOrEqual(0);

    // 같은 컨텍스트에서 다시 열면 처음부터 답한 상태이고 띠가 보이지 않는다
    await page.goto("/");
    await expect(html(page), "재방문 동의 속성").toHaveAttribute(
      CONSENT_ATTR,
      "decided",
    );
    await expect(byKey(page, K8.consentBand), "재방문 동의 띠").toBeHidden();
  } finally {
    await context.close();
  }
});
