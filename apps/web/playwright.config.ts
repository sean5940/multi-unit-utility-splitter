import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
const JSON_REPORT = "test-results/acceptance-e2e.json";

// CLI 에서 --reporter=list,json 을 주면 설정의 reporter 옵션이 버려진다.
// 그때도 같은 파일에 json 리포트가 나오게 설정 파일 기준 기본 이름을 둔다.
process.env.PLAYWRIGHT_JSON_OUTPUT_NAME ??= JSON_REPORT;

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  // Playwright 는 시작할 때 outputDir 을 비운다. vitest 리포트가 같은 test-results 에
  // 있으므로 산출물은 하위 폴더에 둔다.
  outputDir: "test-results/e2e-artifacts",
  globalSetup: "./e2e/global-setup.ts",
  // 에뮬레이터 문서와 저장소 상태가 병렬 워커와 섞이지 않게 한다
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: JSON_REPORT }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 390, height: 844 },
    permissions: ["clipboard-read", "clipboard-write"],
    trace: "off",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: {
    // 인수 빌드(에뮬레이터 주소·시험 측정 ID 포함)를 만든 뒤 정적 내보내기 산출물을
    // 확장자 없는 주소(/notice·/pricing)로 연다. 빌드를 여기서도 하는 까닭은 두 가지다.
    // 하네스 task 검증은 준비 명령 없이 playwright test 만 부른다. 단위 게이트의
    // npm run build 가 남긴 out 은 환경값이 빠진 판이라 그대로 열면 안 된다.
    command: `npm run build:acceptance && npx serve out -l ${PORT} --no-clipboard --no-port-switching`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
