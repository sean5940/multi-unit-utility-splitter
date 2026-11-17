import { clearEmulatorDocuments } from "./support/emulator";

// emulators:exec 안에서만 FIRESTORE_EMULATOR_HOST 가 있다.
// 그 밖(단위 게이트)에서는 네트워크를 부르지 않고 바로 끝낸다.
export default async function setup(): Promise<void> {
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    return;
  }
  await clearEmulatorDocuments();
}
