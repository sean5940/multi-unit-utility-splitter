import { readFileSync } from "node:fs";
import { deleteApp, initializeApp, type FirebaseApp } from "@firebase/app";
import {
  addDoc,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  serverTimestamp,
  terminate,
  updateDoc,
  type Firestore,
} from "@firebase/firestore";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import {
  EMULATOR_PROJECT_ID,
  clearEmulatorDocuments,
  emulatorEnabled,
  emulatorHost,
  loadEmulatorRules,
  seedEmulatorDocument,
} from "./support/emulator";

const RULES_PATH = new URL("../../../../firestore.rules", import.meta.url);

// 지금 설치 트리에는 @firebase/app 이 두 판 있다(루트와 firebase/node_modules 안).
// @firebase/firestore 는 루트 판에 등록하므로 firebase/app 으로 앱을 만들면
// getFirestore 가 「Service firestore is not available」 로 진다. 그래서 둘 다 루트 판에서 읽는다.

type Outcome = "allowed" | "denied" | `error:${string}`;

let app: FirebaseApp | undefined;
let db: Firestore | undefined;

// 규칙 거부를 예외 대신 값으로 바꿔 assertion 으로 견주게 한다.
// 에뮬레이터 밖이면 클라이언트를 만들지 않는다. 연결 없는 Firestore 쓰기는 끝나지 않고
// 기다리므로 부르지 않고 바로 "error:no-emulator" 를 돌려준다.
async function attempt(
  operation: (store: Firestore) => Promise<unknown>,
): Promise<Outcome> {
  if (!db) return "error:no-emulator";
  try {
    await operation(db);
    return "allowed";
  } catch (error) {
    const code = (error as { code?: string }).code ?? "unknown";
    return code === "permission-denied" ? "denied" : `error:${code}`;
  }
}

describe("Firestore 보안 규칙 인수 시험", () => {
  beforeAll(async () => {
    if (!emulatorEnabled()) return;
    await loadEmulatorRules(readFileSync(RULES_PATH, "utf8"));
    await clearEmulatorDocuments();
    await seedEmulatorDocument("preregistrations/existing", {
      email: "seed@example.com",
      plan: "monthly",
    });

    // 로그인하지 않은 웹 클라이언트와 같은 조건으로 에뮬레이터에 붙는다
    app = initializeApp(
      { projectId: EMULATOR_PROJECT_ID, apiKey: "demo-api-key" },
      "rules-acceptance",
    );
    const store = getFirestore(app);
    const [host, port] = emulatorHost().split(":");
    connectFirestoreEmulator(store, host, Number(port));
    db = store;
  });

  afterAll(async () => {
    if (db) await terminate(db);
    if (app) await deleteApp(app);
    if (emulatorEnabled()) await clearEmulatorDocuments();
  });

  test("TC-multi-unit-utility-splitter-013 Firestore 보안 규칙이 사전 등록 생성만 받는다", async () => {
    const preregistrations = (store: Firestore) =>
      collection(store, "preregistrations");
    const existing = (store: Firestore) =>
      doc(store, "preregistrations/existing");
    const longEmail = `${"a".repeat(255 - "@example.com".length)}@example.com`;

    const outcomes = {
      create: await attempt((store) =>
        addDoc(preregistrations(store), {
          email: "owner@example.com",
          plan: "monthly",
          createdAt: serverTimestamp(),
        }),
      ),
      extraField: await attempt((store) =>
        addDoc(preregistrations(store), {
          email: "owner@example.com",
          plan: "monthly",
          createdAt: serverTimestamp(),
          extra: "x",
        }),
      ),
      invalidEmail: await attempt((store) =>
        addDoc(preregistrations(store), {
          email: "owner@example",
          plan: "monthly",
          createdAt: serverTimestamp(),
        }),
      ),
      email255: await attempt((store) =>
        addDoc(preregistrations(store), {
          email: longEmail,
          plan: "monthly",
          createdAt: serverTimestamp(),
        }),
      ),
      read: await attempt((store) => getDoc(existing(store))),
      // 단건 읽기만 막고 목록 조회를 열어 두는 규칙(이메일 전체 유출)도 잡는다
      list: await attempt((store) => getDocs(preregistrations(store))),
      update: await attempt((store) =>
        updateDoc(existing(store), { plan: "yearly" }),
      ),
      delete: await attempt((store) => deleteDoc(existing(store))),
      otherCollection: await attempt((store) =>
        addDoc(collection(store, "settlements"), { month: "2026-11" }),
      ),
    };

    expect(longEmail).toHaveLength(255);
    expect(outcomes).toEqual({
      create: "allowed",
      extraField: "denied",
      invalidEmail: "denied",
      email255: "denied",
      read: "denied",
      list: "denied",
      update: "denied",
      delete: "denied",
      otherCollection: "denied",
    });
  });
});
