import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

// 저장소 루트: 이 파일에서 네 단계 위
const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const UI_LINT = path.join(os.homedir(), ".ai-config/scripts/sdlc/ui_lint.py");

// 색 글자를 잡는 규칙 이름 셋(출력 줄의 둘째 낱말)
const COLOR_RULES = ["raw_color", "design_color_drift", "ai_tell_hex"];

test(
  "TC-epic-20261119-009 앱 루트에 ui_lint 를 돌리면 raw_color·design_color_drift·ai_tell_hex 줄이 없다",
  { timeout: 60_000 },
  () => {
    // 스크립트가 없으면 건너뛰지 않고 여기서 실패한다
    expect(existsSync(UI_LINT)).toBe(true);

    const result = spawnSync("python3", [UI_LINT, "apps/web"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      timeout: 60_000,
    });
    // 실행을 시작하지 못했거나 시간 안에 끝나지 않으면 error 가 남는다
    expect(result.error).toBeUndefined();
    // 끝까지 돈 실행은 0(걸린 줄 없음)이나 1(걸린 줄 있음)로 끝난다. 그 밖의 값은 검사가 돌지 않은 것이다
    expect([0, 1]).toContain(result.status);

    const stdout = result.stdout ?? "";
    const colorLines = stdout
      .split("\n")
      .filter((line) => COLOR_RULES.includes(line.split(/\s+/)[1] ?? ""));
    expect(colorLines).toEqual([]);

    // DESIGN.md 를 못 찾아 design_color_drift 가 돌지 않았다면 0줄이어도 통과가 아니다
    const skipLines = (result.stderr ?? "")
      .split("\n")
      .filter(
        (line) =>
          line.includes("design_color_drift") && line.includes("건너뛴다"),
      );
    expect(skipLines).toEqual([]);
  },
);
