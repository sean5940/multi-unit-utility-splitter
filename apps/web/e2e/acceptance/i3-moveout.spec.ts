import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  MOVEOUT_NOTE_TEXT,
  MOVEOUT_TITLE,
  meterNoticeLines,
} from "../../test/acceptance/support/i3-base";
import {
  K3,
  byKey,
  clickVisible,
  denyClipboardWrite,
  enterMoveoutDaysInput,
  enterMoveoutMeterInput,
  fillVisible,
} from "../support/app";

test("TC-multi-unit-utility-splitter-i3-001 눈금 기준 입력을 넣으면 단가·사용량·201호 퇴실 몫과 참고 금액 문장이 보인다", async ({
  page,
}) => {
  await page.goto("/moveout");
  await expect(page.locator("h1")).toHaveText(MOVEOUT_TITLE);
  await expect(byKey(page, K3.resultEmpty)).toHaveText(
    "퇴실일과 고지서·눈금 칸을 채우면 퇴실 몫이 나옵니다.",
  );
  await expect(byKey(page, K3.noticeCopy)).toBeDisabled();

  await enterMoveoutMeterInput(page);
  await expect(byKey(page, K3.utilityGroup)).toHaveCount(1);
  await expect(byKey(page, K3.resultUnitPrice).first()).toContainText(
    "단가 200원/kWh",
  );
  await expect(byKey(page, K3.resultUsage).first()).toContainText(
    "사용량 60kWh(1100→1160)",
  );
  await expect(byKey(page, K3.result)).toContainText("201호 퇴실 몫");
  await expect(byKey(page, K3.resultShare).first()).toHaveText("12,000원");
  await expect(byKey(page, K3.referenceNote)).toHaveText(MOVEOUT_NOTE_TEXT);
  await expect(byKey(page, K3.resultEmpty)).toHaveCount(0);
  await expect(byKey(page, K3.resultBlocked)).toHaveCount(0);
  await expect(byKey(page, K3.resultTotal)).toHaveCount(0);
  await expect(byKey(page, K3.result)).toHaveAttribute("aria-live", "polite");
});

test("TC-multi-unit-utility-splitter-i3-003 일수 기준 입력은 당월 일수로 10,000원, 30일 고정으로 바꾸면 10,333원을 보인다", async ({
  page,
}) => {
  await page.goto("/moveout");
  await clickVisible(byKey(page, K3.basisDays));
  await expect(byKey(page, K3.startDate)).toBeVisible();
  await expect(byKey(page, K3.dayruleActual)).toBeVisible();
  await expect(byKey(page, K3.dayruleFixed30)).toBeVisible();
  await expect(byKey(page, K3.dayruleActual)).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // 일할 시작일이 비어 있으면 퇴실일을 넣는 순간 그 달 1일이 채워진다
  await expect(byKey(page, K3.startDate)).toHaveValue("");
  await fillVisible(byKey(page, K3.moveoutDate), "2026-12-10");
  await expect(byKey(page, K3.startDate)).toHaveValue("2026-12-01");

  await fillVisible(byKey(page, K3.unitName), "102호");
  await clickVisible(byKey(page, K3.utilityWater));
  await fillVisible(byKey(page, K3.monthShare).first(), "31000");
  await expect(byKey(page, K3.resultDays).first()).toContainText("거주 10일");
  await expect(byKey(page, K3.resultBasisDays).first()).toContainText(
    "기준 31일",
  );
  await expect(byKey(page, K3.result)).toContainText("102호 퇴실 몫");
  await expect(byKey(page, K3.resultShare).first()).toHaveText("10,000원");

  await clickVisible(byKey(page, K3.dayruleFixed30));
  await expect(byKey(page, K3.resultBasisDays).first()).toContainText(
    "기준 30일",
  );
  await expect(byKey(page, K3.resultShare).first()).toHaveText("10,333원");
  await expect(byKey(page, K3.dayruleFixed30)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

// aria-describedby 에 든 id 목록
async function describedByIds(locator: Locator): Promise<string[]> {
  return ((await locator.getAttribute("aria-describedby")) ?? "").split(/\s+/);
}

// 오류 상태: 오류 문장 아래 금액·근거·참고 금액 문장이 없고 안내 문자는 빈 문장과 비활성 복사 버튼이다
async function expectBlockedResult(page: Page): Promise<void> {
  await expect(byKey(page, K3.resultBlocked)).toHaveText(
    "표시한 칸을 고치면 퇴실 몫이 나옵니다.",
  );
  await expect(byKey(page, K3.resultShare)).toHaveCount(0);
  await expect(byKey(page, K3.resultUnitPrice)).toHaveCount(0);
  await expect(byKey(page, K3.referenceNote)).toHaveCount(0);
  await expect(byKey(page, K3.noticeEmpty)).toHaveText(
    "퇴실 몫이 나오면 여기에 안내 문자가 만들어집니다.",
  );
  await expect(byKey(page, K3.noticeCopy)).toBeDisabled();
}

const DATE_ERROR_TEXT =
  "퇴실일이 일할 시작일보다 앞서거나 다른 달입니다. 시작일과 같은 달의 시작일 이후 날짜를 넣어 주세요.";

test("TC-multi-unit-utility-splitter-i3-004 눈금이 줄거나 퇴실일이 범위 밖이면 칸 옆 오류 문구가 보이고 금액과 복사가 막힌다", async ({
  page,
  context,
}) => {
  await page.goto("/moveout");
  await enterMoveoutMeterInput(page, { moveout: "1090" });
  const meterError = byKey(page, K3.meterError).first();
  await expect(meterError).toHaveText(
    "퇴실일 눈금이 지난 정산 눈금보다 작습니다. 지난 정산 눈금보다 크거나 같은 값을 넣어 주세요.",
  );
  const meterMoveout = byKey(page, K3.meterMoveout).first();
  await expect(meterMoveout).toHaveAttribute("aria-invalid", "true");
  const meterErrorId = await meterError.getAttribute("id");
  expect(meterErrorId).not.toBeNull();
  expect(await describedByIds(meterMoveout)).toContain(meterErrorId);
  await expectBlockedResult(page);

  const daysPage = await context.newPage();
  await daysPage.goto("/moveout");
  await enterMoveoutDaysInput(daysPage);
  const moveoutDate = byKey(daysPage, K3.moveoutDate);
  await fillVisible(moveoutDate, "2026-11-30");
  await expect(byKey(daysPage, K3.dateError)).toHaveText(DATE_ERROR_TEXT);
  await expect(moveoutDate).toHaveAttribute("aria-invalid", "true");
  await expectBlockedResult(daysPage);

  await fillVisible(moveoutDate, "2027-01-05");
  await expect(byKey(daysPage, K3.startDate)).toHaveValue("2026-12-01");
  await expect(byKey(daysPage, K3.dateError)).toHaveText(DATE_ERROR_TEXT);
  await expect(moveoutDate).toHaveAttribute("aria-invalid", "true");
  await expectBlockedResult(daysPage);
});

test("TC-multi-unit-utility-splitter-i3-005 눈금 기준 입력의 안내 문자 복사가 근거 문구 전체를 클립보드에 쓰고 복사 완료를 보인다", async ({
  page,
}) => {
  await page.goto("/moveout");
  await enterMoveoutMeterInput(page);
  const lines = meterNoticeLines(`${new URL(page.url()).origin}/moveout`);
  await expect(byKey(page, K3.noticePreview)).toHaveText(lines.join(" "), {
    useInnerText: true,
  });

  await clickVisible(byKey(page, K3.noticeCopy));
  await expect
    .poll(async () =>
      (await page.evaluate(() => navigator.clipboard.readText())).split("\n"),
    )
    .toEqual(lines);
  await expect(byKey(page, K3.noticeCopied)).toHaveText("복사했습니다");
  await expect(byKey(page, K3.noticeCopied)).toHaveAttribute("role", "status");
  await expect(byKey(page, K3.noticeCopyError)).toHaveCount(0);
  await expect(byKey(page, K3.copyFallback)).toHaveCount(0);
});

test("TC-multi-unit-utility-splitter-i3-007 클립보드 쓰기가 거절되면 실패 문구와 본문 전체 글 칸이 보이고 복사 완료는 없다", async ({
  page,
  context,
}) => {
  await denyClipboardWrite(context);
  await page.goto("/moveout");
  await enterMoveoutMeterInput(page);
  const lines = meterNoticeLines(`${new URL(page.url()).origin}/moveout`);

  const noticeCopy = byKey(page, K3.noticeCopy);
  await clickVisible(noticeCopy);
  const copyError = byKey(page, K3.noticeCopyError);
  await expect(copyError).toHaveText(
    "복사하지 못했습니다. 아래 칸의 글을 직접 선택해 복사해 주세요.",
  );
  await expect(copyError).toHaveAttribute("role", "alert");
  const copyErrorId = await copyError.getAttribute("id");
  expect(copyErrorId).not.toBeNull();
  expect(await describedByIds(noticeCopy)).toContain(copyErrorId);

  const fallback = byKey(page, K3.copyFallback);
  await expect(fallback).toHaveJSProperty("readOnly", true);
  await expect(page.getByLabel("복사할 안내 문구")).toHaveAttribute(
    "data-ux-key",
    K3.copyFallback,
  );
  const fallbackText = await fallback.inputValue();
  expect(fallbackText.split("\n")).toEqual(lines);
  await expect(byKey(page, K3.noticePreview)).toHaveText(fallbackText, {
    useInnerText: true,
  });
  await expect(fallback).toBeFocused();
  // 포커스 뒤 다음 틱에 전체 선택하는 구현도 받도록 선택 범위는 기다려 본다
  await expect
    .poll(() =>
      fallback.evaluate((element) => {
        const area = element as HTMLTextAreaElement;
        return area.value.length > 0 &&
          area.selectionStart === 0 &&
          area.selectionEnd === area.value.length
          ? "all"
          : `${area.selectionStart}-${area.selectionEnd}/${area.value.length}`;
      }),
    )
    .toBe("all");
  await expect(byKey(page, K3.noticeCopied)).toHaveCount(0);
});
