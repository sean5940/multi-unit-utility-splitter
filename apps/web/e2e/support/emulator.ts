// Playwright 쪽에서 쓰는 Firestore 에뮬레이터 REST 도구.
// vitest 쪽과 같은 도구를 다시 내보낸다(e2e 경로 안에서 import 하려는 것).
export {
  clearEmulatorDocuments,
  emulatorEnabled,
  readEmulatorDocuments,
} from "../../test/acceptance/support/emulator";
