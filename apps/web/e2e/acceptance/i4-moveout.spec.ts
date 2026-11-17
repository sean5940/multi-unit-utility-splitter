import { expect, test, type Page } from "@playwright/test";
import {
  BLOCKED_TEXT,
  CAP_NOTE_TEXT,
  DATE_FORMAT_ERROR_TEXT,
  MONTH_SHARE_HINT_TEXT,
  MOVEOUT_BEFORE_START_TEXT,
  MOVEOUT_TITLE,
  START_TOO_EARLY_TEXT,
  capNoticeLines,
  twoMonthNoticeLines,
} from "../../test/acceptance/support/i4-base";
import {
  K3,
  K4,
  byKey,
  clickVisible,
  describedByIds,
  enterMoveoutDaysInput,
  enterMoveoutTwoMonthInput,
  fillAndLeave,
  fillVisible,
} from "../support/app";

test("TC-multi-unit-utility-splitter-i4-001 두 달 기준 입력을 넣으면 달 구간 줄 둘과 합계가 보이고 30일 고정으로 바꾸면 같은 자리가 바뀐다", async ({
  page,
}) => {
  await page.goto("/moveout");
  await expect(page.locator("h1")).toHaveText(MOVEOUT_TITLE);
  await clickVisible(byKey(page, K3.basisDays));

  const hint = byKey(page, K4.monthShareHint).first();
  await expect(hint).toHaveText(MONTH_SHARE_HINT_TEXT);
  const hintId = await hint.getAttribute("id");
  expect(hintId).toBeTruthy();
  expect(await describedByIds(byKey(page, K3.monthShare).first())).toContain(
    hintId,
  );

  const moveoutDate = byKey(page, K3.moveoutDate);
  const startDate = byKey(page, K3.startDate);
  await expect(moveoutDate).toHaveAttribute("type", "text");
  await expect(startDate).toHaveAttribute("type", "text");
  await expect(moveoutDate).toHaveAttribute("placeholder", "2026-12-10");
  await expect(startDate).toHaveAttribute("placeholder", "2026-12-01");

  await enterMoveoutTwoMonthInput(page);
  const rows = byKey(page, K4.segmentRow);
  await expect(rows).toHaveCount(2);
  await expect(byKey(page, K4.segmentBasis)).toHaveText([
    "11월 10일 ÷ 30일",
    "12월 10일 ÷ 31일",
  ]);
  await expect(byKey(page, K4.segmentShare)).toHaveText([
    "10,333원",
    "10,000원",
  ]);
  await expect(rows).toContainText([
    "31,000원 × 10일 ÷ 30일",
    "31,000원 × 10일 ÷ 31일",
  ]);
  const resultDays = byKey(page, K3.resultDays).first();
  await expect(resultDays).toContainText("거주 20일");
  await expect(resultDays).toContainText("2026-11-21~2026-12-10");
  await expect(byKey(page, K3.result)).toContainText("102호 퇴실 몫 합계");
  await expect(byKey(page, K3.resultShare).first()).toHaveText("20,333원");
  await expect(byKey(page, K3.resultBasisDays)).toHaveCount(0);
  await expect(byKey(page, K4.capNote)).toHaveCount(0);
  await expect(byKey(page, K3.resultBlocked)).toHaveCount(0);

  await clickVisible(byKey(page, K3.dayruleFixed30));
  await expect(byKey(page, K4.segmentBasis)).toHaveText([
    "11월 10일 ÷ 30일",
    "12월 10일 ÷ 30일",
  ]);
  await expect(byKey(page, K4.segmentShare)).toHaveText([
    "10,333원",
    "10,333원",
  ]);
  await expect(byKey(page, K3.resultShare).first()).toHaveText("20,666원");
  await expect(byKey(page, K4.capNote)).toHaveCount(0);

  // 퇴실일을 바꿔도 사람이 넣은 시작일은 덮어쓰지 않는다
  await fillVisible(moveoutDate, "2026-12-11");
  await expect(startDate).toHaveValue("2026-11-21");
});

// 날짜 오류 상태: 오류 문장 아래 금액·구간 줄·빈 문장이 없고 안내 문자 복사는 비활성이다
async function expectDateBlocked(page: Page): Promise<void> {
  await expect(byKey(page, K3.resultBlocked)).toHaveText(BLOCKED_TEXT);
  await expect(byKey(page, K3.resultShare)).toHaveCount(0);
  await expect(byKey(page, K4.segmentRow)).toHaveCount(0);
  await expect(byKey(page, K3.resultEmpty)).toHaveCount(0);
  await expect(byKey(page, K3.noticeCopy)).toBeDisabled();
}

test("TC-multi-unit-utility-splitter-i4-004 기간 범위를 벗어난 날짜는 해당 칸 아래 문장을 보이고 금액과 복사를 막는다", async ({
  page,
  context,
}) => {
  await page.goto("/moveout");
  await enterMoveoutDaysInput(page);
  const startDate = byKey(page, K3.startDate);
  await fillVisible(startDate, "2026-10-31");
  const startError = byKey(page, K4.startDateError);
  await expect(startError).toHaveText(START_TOO_EARLY_TEXT);
  await expect(startDate).toHaveAttribute("aria-invalid", "true");
  const startErrorId = await startError.getAttribute("id");
  expect(startErrorId).toBeTruthy();
  expect(await describedByIds(startDate)).toContain(startErrorId);
  await expectDateBlocked(page);
  await expect(byKey(page, K4.moveoutDateError)).toHaveCount(0);
  await expect(byKey(page, K3.dateError)).toHaveCount(0);

  // 저장하지 않으므로 같은 컨텍스트의 새 페이지는 빈 입력으로 시작한다
  const endPage = await context.newPage();
  await endPage.goto("/moveout");
  await enterMoveoutDaysInput(endPage);
  const moveoutDate = byKey(endPage, K3.moveoutDate);
  await fillVisible(moveoutDate, "2026-11-30");
  const endError = byKey(endPage, K4.moveoutDateError);
  await expect(endError).toHaveText(MOVEOUT_BEFORE_START_TEXT);
  await expect(moveoutDate).toHaveAttribute("aria-invalid", "true");
  const endErrorId = await endError.getAttribute("id");
  expect(endErrorId).toBeTruthy();
  expect(await describedByIds(moveoutDate)).toContain(endErrorId);
  await expect(byKey(endPage, K3.startDate)).toHaveValue("2026-12-01");
  await expectDateBlocked(endPage);
  await expect(byKey(endPage, K3.dateError)).toHaveCount(0);
});

test("TC-multi-unit-utility-splitter-i4-005 형식이 틀렸거나 달력에 없는 날짜는 칸을 떠날 때 문장을 보이고 입력 대기가 아니라 막힘을 보인다", async ({
  page,
}) => {
  await page.goto("/moveout");
  await enterMoveoutDaysInput(page);
  const moveoutDate = byKey(page, K3.moveoutDate);
  // 글자 칸이어야 형식이 틀린 값을 fill() 할 수 있다. 날짜 칸이면 동작 오류가 아니라 기대 실패로 지게 한다
  await expect(moveoutDate).toHaveAttribute("type", "text");

  await fillVisible(moveoutDate, "2026-12-32");
  await expect(byKey(page, K4.moveoutDateError)).toHaveCount(0);
  await expect(byKey(page, K3.resultBlocked)).toHaveCount(0);

  await moveoutDate.press("Tab");
  const endError = byKey(page, K4.moveoutDateError);
  await expect(endError).toHaveText(DATE_FORMAT_ERROR_TEXT);
  await expect(moveoutDate).toHaveAttribute("aria-invalid", "true");
  const endErrorId = await endError.getAttribute("id");
  expect(endErrorId).toBeTruthy();
  expect(await describedByIds(moveoutDate)).toContain(endErrorId);
  await expectDateBlocked(page);

  // 고친 값은 칸을 떠나기 전에도 오류가 사라지고 금액이 나온다
  await fillVisible(moveoutDate, "2026-12-10");
  await expect(byKey(page, K4.moveoutDateError)).toHaveCount(0);
  await expect(byKey(page, K3.resultShare).first()).toHaveText("10,000원");

  const startDate = byKey(page, K3.startDate);
  await fillAndLeave(startDate, "20261201");
  await expect(byKey(page, K4.startDateError)).toHaveText(
    DATE_FORMAT_ERROR_TEXT,
  );
  await expect(startDate).toHaveAttribute("aria-invalid", "true");
  await expectDateBlocked(page);
  await expect(byKey(page, K4.moveoutDateError)).toHaveCount(0);
});

test("TC-multi-unit-utility-splitter-i4-006 30일 고정 기준에서 31일 거주는 한 달 몫으로 묶이고 상한 문장이 보인다", async ({
  page,
}) => {
  await page.goto("/moveout");
  await enterMoveoutDaysInput(page);
  await fillVisible(byKey(page, K3.moveoutDate), "2026-12-31");
  await clickVisible(byKey(page, K3.dayruleFixed30));

  await expect(byKey(page, K3.resultDays).first()).toContainText("거주 31일");
  const basisDays = byKey(page, K3.resultBasisDays).first();
  await expect(basisDays).toContainText("기준 30일");
  await expect(basisDays).toContainText("31,000원 × 31일 ÷ 30일");
  await expect(byKey(page, K4.capNote)).toHaveText(CAP_NOTE_TEXT);
  await expect(byKey(page, K3.result)).toContainText("102호 퇴실 몫");
  await expect(byKey(page, K3.resultShare).first()).toHaveText("31,000원");
  await expect(page.locator("body")).not.toContainText("32,033원");
  await expect(byKey(page, K4.segmentRow)).toHaveCount(0);

  // 상한 문장 줄이 참고 금액 줄 바로 앞에 있는 순서를 줄 전체 일치로 본다
  const noticeUrl = `${new URL(page.url()).origin}/moveout`;
  const preview = byKey(page, K3.noticePreview);
  await expect(preview).toHaveText(capNoticeLines(noticeUrl).join(" "), {
    useInnerText: true,
  });

  await clickVisible(byKey(page, K3.dayruleActual));
  await expect(byKey(page, K3.resultBasisDays).first()).toContainText(
    "기준 31일",
  );
  await expect(byKey(page, K3.resultShare).first()).toHaveText("31,000원");
  await expect(byKey(page, K4.capNote)).toHaveCount(0);
  await expect(preview).not.toContainText(CAP_NOTE_TEXT);
});

test("TC-multi-unit-utility-splitter-i4-008 두 달 결과의 안내 문자 복사가 구간 근거 전체를 클립보드에 쓰고 복사 완료를 보인다", async ({
  page,
}) => {
  await page.goto("/moveout");
  await enterMoveoutTwoMonthInput(page);
  const lines = twoMonthNoticeLines(`${new URL(page.url()).origin}/moveout`);
  await expect(byKey(page, K3.noticePreview)).toHaveText(lines.join(" "), {
    useInnerText: true,
  });

  // 복사 버튼은 비활성이어도 보이므로 활성인지 먼저 기대해 동작 시간 초과 대신 기대 실패로 지게 한다
  const noticeCopy = byKey(page, K3.noticeCopy);
  await expect(noticeCopy).toBeEnabled();
  await noticeCopy.click();
  await expect
    .poll(async () =>
      (await page.evaluate(() => navigator.clipboard.readText())).split("\n"),
    )
    .toEqual(lines);

  const copied = (
    await page.evaluate(() => navigator.clipboard.readText())
  ).split("\n");
  for (const part of [
    "102호",
    "일할 시작일 2026-11-21",
    "퇴실일 2026-12-10",
    "수도",
    "한 달 몫 31,000원",
    "11월 10일 ÷ 30일 10,333원",
    "12월 10일 ÷ 31일 10,000원",
    "합계 20,333원",
  ]) {
    expect(copied.join("\n")).toContain(part);
  }
  await expect(byKey(page, K3.noticeCopied)).toHaveText("복사했습니다");
  await expect(byKey(page, K3.noticeCopied)).toHaveAttribute("role", "status");
  await expect(byKey(page, K3.noticeCopyError)).toHaveCount(0);
});
