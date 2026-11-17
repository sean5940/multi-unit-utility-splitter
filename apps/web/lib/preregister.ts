import type { Firestore } from "@firebase/firestore";
import type { Plan } from "./plan";

export const PREREGISTER_TIMEOUT_MS = 10_000;

export type PreregisterResult =
  { ok: true } | { ok: false; reason: "invalid_email" | "offline" | "server" };

// firestore.rules 의 이메일 조건과 같아야 한다
const EMAIL_MAX_LENGTH = 254;
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function isValidEmail(email: string): boolean {
  return email.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(email);
}

let firestorePromise: Promise<Firestore> | null = null;

async function createFirestore(): Promise<Firestore> {
  const [{ initializeApp }, { connectFirestoreEmulator, getFirestore }] =
    await Promise.all([import("@firebase/app"), import("@firebase/firestore")]);

  // process.env[name] 꼴은 Next 가 값을 박아 넣지 않아서 점 표기로 읽는다
  const emulatorHost = process.env.NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST;
  if (emulatorHost) {
    const app = initializeApp(
      { projectId: "demo-multi-unit-utility-splitter", apiKey: "demo-api-key" },
      "preregister",
    );
    const store = getFirestore(app);
    const [host, port] = emulatorHost.split(":");
    connectFirestoreEmulator(store, host, Number(port));
    return store;
  }

  const response = await fetch("/__/firebase/init.json");
  if (!response.ok) throw new Error("Firebase 설정을 받지 못했다");
  return getFirestore(initializeApp(await response.json(), "preregister"));
}

// 앱은 한 번만 만든다. 만들다 실패하면 비워서 다음 제출이 다시 시도한다
function getStore(): Promise<Firestore> {
  firestorePromise ??= createFirestore().catch((error: unknown) => {
    firestorePromise = null;
    throw error;
  });
  return firestorePromise;
}

async function save(email: string, plan: Plan | null): Promise<void> {
  const { addDoc, collection, serverTimestamp } =
    await import("@firebase/firestore");
  const store = await getStore();
  await addDoc(collection(store, "preregistrations"), {
    email,
    plan,
    createdAt: serverTimestamp(),
  });
}

export async function submitPreregistration(
  email: string,
  plan: Plan | null,
): Promise<PreregisterResult> {
  const trimmed = email.trim();
  if (!isValidEmail(trimmed)) return { ok: false, reason: "invalid_email" };
  // Node 의 navigator 에는 onLine 이 없어서 undefined 는 온라인으로 본다
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { ok: false, reason: "offline" };
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error("사전 등록 저장 시간 초과")),
      PREREGISTER_TIMEOUT_MS,
    );
  });
  try {
    await Promise.race([save(trimmed, plan), timeout]);
    return { ok: true };
  } catch {
    return { ok: false, reason: "server" };
  } finally {
    clearTimeout(timer);
  }
}
