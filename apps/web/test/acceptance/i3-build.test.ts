// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

// jsdom 환경에서는 import.meta.url 이 file 주소가 아니라서 vitest 를 도는 apps/web 기준으로 경로를 만든다
const MOVEOUT_HTML = resolve(process.cwd(), "out", "moveout.html");
const SITEMAP_XML = resolve(process.cwd(), "out", "sitemap.xml");

test("TC-multi-unit-utility-splitter-i3-010 정적 빌드의 퇴실 페이지 머리에 제목·설명이 있고 noindex 가 없으며 사이트맵에 주소가 있다", () => {
  expect(existsSync(MOVEOUT_HTML)).toBe(true);
  const doc = new DOMParser().parseFromString(
    readFileSync(MOVEOUT_HTML, "utf8"),
    "text/html",
  );

  expect(doc.title).toBe("퇴실 공과금 일할 계산기 | 호실 공과금 정산기");

  const description =
    doc.querySelector('meta[name="description"]')?.getAttribute("content") ??
    "";
  expect(description).not.toBe("");
  expect(
    description.includes("퇴실 공과금 일할 계산기") ||
      description.includes("퇴실"),
  ).toBe(true);

  const noindexTags = [
    ...doc.querySelectorAll('meta[name="robots"], meta[name="googlebot"]'),
  ].filter((meta) => (meta.getAttribute("content") ?? "").includes("noindex"));
  expect(noindexTags).toHaveLength(0);

  expect(doc.querySelector("h1")?.textContent).toBe("퇴실 공과금 일할 계산기");
  // 인라인 script(RSC payload) 글자로 통과하지 않게 script·template 을 뺀 본문만 본다
  const body = doc.body.cloneNode(true) as HTMLElement;
  body
    .querySelectorAll("script, template")
    .forEach((element) => element.remove());
  expect(body.textContent ?? "").toContain("계산 방법");

  expect(existsSync(SITEMAP_XML)).toBe(true);
  const locs = [
    ...readFileSync(SITEMAP_XML, "utf8").matchAll(
      /<loc>\s*([^<\s]+)\s*<\/loc>/g,
    ),
  ].map((match) => match[1]);
  const moveoutLocs = locs.filter((loc) =>
    new URL(loc).pathname.endsWith("/moveout"),
  );
  expect(moveoutLocs).toHaveLength(1);
});
