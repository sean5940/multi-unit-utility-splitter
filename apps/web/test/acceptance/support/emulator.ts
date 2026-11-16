// Firestore 에뮬레이터 REST 를 부르는 시험 준비 도구.
// 에뮬레이터 주소는 emulators:exec 가 넘기는 FIRESTORE_EMULATOR_HOST 를 읽는다.

export const EMULATOR_PROJECT_ID = "demo-multi-unit-utility-splitter";

const DEFAULT_EMULATOR_HOST = "127.0.0.1:8080";

export function emulatorHost(): string {
  return process.env.FIRESTORE_EMULATOR_HOST ?? DEFAULT_EMULATOR_HOST;
}

// emulators:exec 안에서만 FIRESTORE_EMULATOR_HOST 가 있다.
// 에뮬레이터 없이 돌면 준비 단계(beforeAll·beforeEach)가 네트워크를 부르지 않게
// 이 값으로 가른다. 준비가 예외로 지면 시험이 skip 으로 남아 판정이 나오지 않는다.
export function emulatorEnabled(): boolean {
  return Boolean(process.env.FIRESTORE_EMULATOR_HOST);
}

export const NO_EMULATOR = "에뮬레이터 없음(FIRESTORE_EMULATOR_HOST 가 없다)";

function documentsUrl(): string {
  return `http://${emulatorHost()}/v1/projects/${EMULATOR_PROJECT_ID}/databases/(default)/documents`;
}

// 에뮬레이터의 모든 문서를 지운다
export async function clearEmulatorDocuments(): Promise<void> {
  const response = await fetch(
    `http://${emulatorHost()}/emulator/v1/projects/${EMULATOR_PROJECT_ID}/databases/(default)/documents`,
    { method: "DELETE" },
  );
  if (!response.ok) {
    throw new Error(`에뮬레이터 문서를 지우지 못했다: HTTP ${response.status}`);
  }
}

// 보안 규칙 원문을 에뮬레이터에 싣는다
export async function loadEmulatorRules(rules: string): Promise<void> {
  const response = await fetch(
    `http://${emulatorHost()}/emulator/v1/projects/${EMULATOR_PROJECT_ID}:securityRules`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rules: { files: [{ content: rules }] } }),
    },
  );
  if (!response.ok) {
    throw new Error(`보안 규칙을 싣지 못했다: HTTP ${response.status}`);
  }
}

// 보안 규칙을 건너뛰는 owner 토큰으로 문자열 필드만 가진 문서를 만든다
export async function seedEmulatorDocument(
  path: string,
  fields: Record<string, string>,
): Promise<void> {
  const body = {
    fields: Object.fromEntries(
      Object.entries(fields).map(([name, value]) => [
        name,
        { stringValue: value },
      ]),
    ),
  };
  const response = await fetch(`${documentsUrl()}/${path}`, {
    method: "PATCH",
    headers: {
      Authorization: "Bearer owner",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`에뮬레이터 문서를 만들지 못했다: HTTP ${response.status}`);
  }
}

export interface EmulatorDocument {
  name: string;
  fields: Record<string, { stringValue?: string } & Record<string, unknown>>;
}

// 보안 규칙을 건너뛰는 owner 토큰으로 컬렉션 문서를 모두 읽는다
export async function listEmulatorDocuments(
  collection: string,
): Promise<EmulatorDocument[]> {
  const response = await fetch(`${documentsUrl()}/${collection}`, {
    headers: { Authorization: "Bearer owner" },
  });
  if (!response.ok) {
    throw new Error(`에뮬레이터 문서를 읽지 못했다: HTTP ${response.status}`);
  }
  const body = (await response.json()) as { documents?: EmulatorDocument[] };
  return body.documents ?? [];
}

// 시험 본문에서 문서를 셀 때 쓴다. 에뮬레이터가 없거나 읽지 못하면 예외 대신
// 사유 문자열을 돌려줘 뒤따르는 기대(문서 수·내용)가 assertion 으로 지게 한다.
export async function readEmulatorDocuments(
  collection: string,
): Promise<EmulatorDocument[] | string> {
  if (!emulatorEnabled()) return NO_EMULATOR;
  try {
    return await listEmulatorDocuments(collection);
  } catch (error) {
    return `에뮬레이터 문서를 읽지 못함: ${String(error)}`;
  }
}
