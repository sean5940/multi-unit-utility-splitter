import type { Firestore } from "@firebase/firestore";

export type PreregisterResult =
  { ok: true } | { ok: false; reason: "invalid_email" | "offline" | "server" };

const MAX_EMAIL_LENGTH = 254;
// firestore.rules 의 이메일 정규식과 같은 뜻이다
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SEND_TIMEOUT_MS = 10_000;
const EMULATOR_PROJECT_ID = "demo-multi-unit-utility-splitter";

export function isValidEmail(email: string): boolean {
  return email.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(email);
}

// ms 안에 끝나지 않으면 던진다. 늦게 끝난 작업의 결과는 버린다
export function withTimeout<T>(task: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    task.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

let firestore: Firestore | undefined;

// Firebase SDK 는 이 화면에서 처음 쓸 때만 불러와 첫 화면 번들에 싣지 않는다.
// 두 패키지 모두 루트 판을 읽어야 서로 다른 @firebase/app 사본을 보지 않는다
async function getDb(): Promise<Firestore> {
  if (firestore) return firestore;
  const [appSdk, firestoreSdk] = await Promise.all([
    import("@firebase/app"),
    import("@firebase/firestore"),
  ]);
  // 빌드 때 값이 박히도록 이 식을 그대로 쓴다
  const emulatorHost = process.env.NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST;
  let db: Firestore;
  if (emulatorHost) {
    const app = appSdk.initializeApp({
      projectId: EMULATOR_PROJECT_ID,
      apiKey: "demo-api-key",
    });
    db = firestoreSdk.getFirestore(app);
    const [host, port] = emulatorHost.split(":");
    firestoreSdk.connectFirestoreEmulator(db, host, Number(port));
  } else {
    const response = await fetch("/__/firebase/init.json");
    if (!response.ok) throw new Error(`init.json HTTP ${response.status}`);
    const app = appSdk.initializeApp(await response.json());
    db = firestoreSdk.getFirestore(app);
  }
  firestore = db;
  return db;
}

async function writePreregistration(
  email: string,
  plan: "monthly" | "yearly" | null,
): Promise<void> {
  const db = await getDb();
  const { addDoc, collection, serverTimestamp } =
    await import("@firebase/firestore");
  await addDoc(collection(db, "preregistrations"), {
    email,
    plan,
    createdAt: serverTimestamp(),
  });
}

export async function submitPreregistration(
  email: string,
  plan: "monthly" | "yearly" | null,
): Promise<PreregisterResult> {
  const trimmed = email.trim();
  if (!isValidEmail(trimmed)) return { ok: false, reason: "invalid_email" };
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { ok: false, reason: "offline" };
  }
  try {
    await withTimeout(writePreregistration(trimmed, plan), SEND_TIMEOUT_MS);
    return { ok: true };
  } catch {
    return { ok: false, reason: "server" };
  }
}
