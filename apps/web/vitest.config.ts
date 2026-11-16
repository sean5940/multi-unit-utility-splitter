import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Playwright 인수 시험(e2e/acceptance/*.spec.ts)을 vitest 가 집지 않게 *.test.ts 만 모은다
    include: ["**/*.test.ts"],
    // 인수 시험 파일들이 같은 에뮬레이터 문서를 보므로 파일을 하나씩 돌린다
    fileParallelism: false,
    // 에뮬레이터 안(FIRESTORE_EMULATOR_HOST 가 있을 때)에서만 문서를 비운다
    globalSetup: ["./test/acceptance/global-setup.ts"],
  },
});
