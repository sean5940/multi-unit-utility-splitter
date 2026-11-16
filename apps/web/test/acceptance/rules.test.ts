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
  emulatorHost,
  loadEmulatorRules,
  seedEmulatorDocument,
} from "./support/emulator";

const RULES_PATH = new URL("../../../../firestore.rules", import.meta.url);

// 지금 설치 트리에는 @firebase/app 이 두 판 있다(루트와 firebase/node_modules 안).
// @firebase/firestore 는 루트 판에 등록하므로 firebase/app 으로 앱을 만들면
// getFirestore 가 「Service firestore is not available」 로 진다. 그래서 둘 다 루트 판에서 읽는다.

type Outcome = "allowed" | "denied" | `error:${string}`;

// 규칙 거부를 예외 대신 값으로 바꿔 assertion 으로 견주게 한다
async function attempt(operation: () => Promise<unknown>): Promise<Outcome> {
  try {
    await operation();
    return "allowed";
  } catch (error) {
    const code = (error as { code?: string }).code ?? "unknown";
    return code === "permission-denied" ? "denied" : `error:${code}`;
  }
}

let app: FirebaseApp;
let db: Firestore;

describe("Firestore 보안 규칙 인수 시험", () => {
  beforeAll(async () => {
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
    db = getFirestore(app);
    const [host, port] = emulatorHost().split(":");
    connectFirestoreEmulator(db, host, Number(port));
  });

  afterAll(async () => {
    if (db) await terminate(db);
    if (app) await deleteApp(app);
    await clearEmulatorDocuments();
  });

  test("TC-multi-unit-utility-splitter-013 Firestore 보안 규칙이 사전 등록 생성만 받는다", async () => {
    const preregistrations = collection(db, "preregistrations");
    const existing = doc(db, "preregistrations/existing");
    const longEmail = `${"a".repeat(255 - "@example.com".length)}@example.com`;

    const outcomes = {
      create: await attempt(() =>
        addDoc(preregistrations, {
          email: "owner@example.com",
          plan: "monthly",
          createdAt: serverTimestamp(),
        }),
      ),
      extraField: await attempt(() =>
        addDoc(preregistrations, {
          email: "owner@example.com",
          plan: "monthly",
          createdAt: serverTimestamp(),
          extra: "x",
        }),
      ),
      invalidEmail: await attempt(() =>
        addDoc(preregistrations, {
          email: "owner@example",
          plan: "monthly",
          createdAt: serverTimestamp(),
        }),
      ),
      email255: await attempt(() =>
        addDoc(preregistrations, {
          email: longEmail,
          plan: "monthly",
          createdAt: serverTimestamp(),
        }),
      ),
      read: await attempt(() => getDoc(existing)),
      // 단건 읽기만 막고 목록 조회를 열어 두는 규칙(이메일 전체 유출)도 잡는다
      list: await attempt(() => getDocs(preregistrations)),
      update: await attempt(() => updateDoc(existing, { plan: "yearly" })),
      delete: await attempt(() => deleteDoc(existing)),
      otherCollection: await attempt(() =>
        addDoc(collection(db, "settlements"), { month: "2026-11" }),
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
