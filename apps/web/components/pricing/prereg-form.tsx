"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { track } from "../../lib/analytics";
// lib/preregister 는 Firebase SDK 를 쓰기 직전에 동적 import 하므로 바로 불러와도
// 첫 화면 번들에 SDK 가 실리지 않는다. 형식·연결 판정은 청크를 받지 않고 끝나
// 연결이 끊긴 첫 제출에서도 연결 없음 문장을 보인다
import { submitPreregistration } from "../../lib/preregister";
import { uxKeys } from "../../lib/ux-keys";
import { FieldError, errorBorderClass } from "../settlement/unit-row";

const INVALID_MESSAGE =
  "이메일 형식이 맞지 않습니다. name@example.com 처럼 @ 뒤에 도메인까지 적어 주세요.";
const SERVER_MESSAGE = "신청을 보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.";
const OFFLINE_MESSAGE =
  "연결이 없어 신청을 보내지 못했습니다. 적은 이메일은 그대로 있으니 연결된 뒤 다시 눌러 주세요.";

const fieldBaseClass =
  "h-11 w-full rounded-control bg-raised px-3 text-body text-ink outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-action";

type Status = "idle" | "sending" | "done";
type FormError = "invalid" | "server" | "offline" | null;

// 출시 알림 사전 등록. 이메일 값은 Firestore 사전 등록 문서에만 쓰고 분석 이벤트에는 싣지 않는다
export function PreregForm({ plan }: { plan: "monthly" | "yearly" | null }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<FormError>(null);
  const errorId = `${id}-error`;
  const usageId = `${id}-usage`;
  const sending = status === "sending";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setStatus("sending");
    setError(null);
    const result = await submitPreregistration(email, plan);
    if (result.ok) {
      setStatus("done");
      track({ name: "preregister_submit", params: { plan: plan ?? "none" } });
      return;
    }
    setStatus("idle");
    if (result.reason === "invalid_email") {
      setError("invalid");
      inputRef.current?.focus();
      return;
    }
    setError(result.reason);
  }

  // 형식 오류와 서버 실패는 칸 바로 아래 같은 곳에 보인다
  const fieldMessage =
    error === "invalid"
      ? INVALID_MESSAGE
      : error === "server"
        ? SERVER_MESSAGE
        : null;

  return (
    <section className="mt-6">
      <div role="status">
        {status === "done" && (
          <p className="flex gap-1.5 text-body break-keep text-ink">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="mt-0.5 size-5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4.5 10.5l3.5 3.5 7.5-8" />
            </svg>
            <span data-ux-key={uxKeys.multiUnitUtilitySplitter03PreregDone}>
              등록했습니다. 출시되면 이 이메일로 알려 드립니다.
            </span>
          </p>
        )}
      </div>
      {status !== "done" && (
        <form
          noValidate
          aria-busy={sending || undefined}
          onSubmit={submit}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${id}-email`}
              className="text-label font-medium text-ink-muted"
            >
              출시 알림 받을 이메일
            </label>
            <input
              ref={inputRef}
              id={`${id}-email`}
              data-ux-key={uxKeys.multiUnitUtilitySplitter03PreregEmail}
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              readOnly={sending}
              aria-invalid={error === "invalid" || undefined}
              aria-describedby={
                fieldMessage ? `${errorId} ${usageId}` : usageId
              }
              onChange={(event) => setEmail(event.target.value)}
              className={`${fieldBaseClass} ${
                error === "invalid"
                  ? errorBorderClass
                  : "border border-hairline"
              }`}
            />
            {fieldMessage && (
              <div role={error === "server" ? "alert" : undefined}>
                <FieldError
                  id={errorId}
                  uxKey={uxKeys.multiUnitUtilitySplitter03PreregError}
                  message={fieldMessage}
                />
              </div>
            )}
          </div>
          <button
            type="submit"
            data-ux-key={uxKeys.multiUnitUtilitySplitter03PreregSubmit}
            disabled={sending}
            className="h-13 w-full rounded-control bg-action text-body font-bold text-on-action outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:bg-divider disabled:text-ink-muted"
          >
            {sending ? "신청 보내는 중" : "출시 알림 신청"}
          </button>
          {error === "offline" && (
            <p role="alert" className="flex gap-1.5 text-label text-error">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="mt-px size-5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3l14 14M7.5 13.5a3.5 3.5 0 0 1 5 0M4.75 10.5a7.5 7.5 0 0 1 3-1.85M12.25 8.65a7.5 7.5 0 0 1 3 1.85M2 7.5a11.5 11.5 0 0 1 3.4-2.3M10 4.5a11.5 11.5 0 0 1 8 3M10 16.25v.01" />
              </svg>
              <span
                data-ux-key={uxKeys.multiUnitUtilitySplitter03PreregOffline}
              >
                {OFFLINE_MESSAGE}
              </span>
            </p>
          )}
        </form>
      )}
      <p id={usageId} className="mt-3 text-label break-keep text-ink-muted">
        이메일은 출시 알림을 보내는 데만 씁니다.
      </p>
    </section>
  );
}
