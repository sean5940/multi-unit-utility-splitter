// Firestore 에뮬레이터 REST 를 부르는 시험 준비 도구.
// 에뮬레이터 주소는 emulators:exec 가 넘기는 FIRESTORE_EMULATOR_HOST 를 읽는다.

export const EMULATOR_PROJECT_ID = "demo-multi-unit-utility-splitter";

const DEFAULT_EMULATOR_HOST = "127.0.0.1:8080";

export function emulatorHost(): string {
  return process.env.FIRESTORE_EMULATOR_HOST ?? DEFAULT_EMULATOR_HOST;
}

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
