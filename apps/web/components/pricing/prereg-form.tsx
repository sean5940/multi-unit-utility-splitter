"use client";

import { useId, useRef, useState, type FormEvent, type JSX } from "react";
import {
  hasRecentHistoryDoorClick,
  hasRecentMidmonthDoorClick,
  track,
} from "../../lib/analytics";
import type { Plan, PricingSource } from "../../lib/plan";
import { isValidEmail, submitPreregistration } from "../../lib/preregister";
import { uxKeys } from "../../lib/ux-keys";
import { errorBorderClass, FieldError } from "../settlement/unit-row";

const FORMAT_ERROR =
  "이메일 형식이 맞지 않습니다. name@example.com 처럼 @ 뒤에 도메인까지 적어 주세요.";

const fieldClass =
  "h-11 w-full rounded-control bg-raised px-3 text-body text-ink outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-action";

// 출시 알림 사전 등록. 저장이 실패해도 적은 이메일은 칸에 그대로 둔다.
// 퇴실 페이지에서 들어와(source=moveout) 등록에 성공하면 moveout_preregister_submit 도 보낸다
export function PreregForm({
  plan,
  source,
}: {
  plan: Plan | null;
  source?: PricingSource | null;
}): JSX.Element {
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  // 형식 오류와 저장 실패는 한 번에 하나만 보인다
  const [error, setError] = useState<"format" | "save" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const errorId = `${id}-error`;
  const loading = phase === "loading";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError(null);
    if (!isValidEmail(email.trim())) {
      setError("format");
      inputRef.current?.focus();
      return;
    }
    setPhase("loading");
    const result = await submitPreregistration(email, plan);
    if (result.ok) {
      setPhase("done");
      const eventPlan = plan ?? "none";
      track({ name: "preregister_submit", params: { plan: eventPlan } });
      if (hasRecentHistoryDoorClick()) {
        track({
          name: "history_preregister_submit",
          params: { plan: eventPlan },
        });
      }
      if (hasRecentMidmonthDoorClick()) {
        track({
          name: "midmonth_preregister_submit",
          params: { plan: eventPlan },
        });
      }
      if (source === "moveout") {
        track({
          name: "moveout_preregister_submit",
          params: { plan: eventPlan },
        });
      }
      return;
    }
    setPhase("idle");
    setError(result.reason === "invalid_email" ? "format" : "save");
  }

  return (
    <div className="mt-6">
      {/* 완료 문장이 처음 끼워질 때도 스크린 리더가 읽도록 늘 있는 aria-live 영역 안에 둔다 */}
      <div aria-live="polite">
        {phase === "done" && (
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
              <circle cx="10" cy="10" r="7.25" />
              <path d="M6.75 10.25l2.25 2.25 4.25-4.5" />
            </svg>
            <span
              role="status"
              data-ux-key={uxKeys.multiUnitUtilitySplitterI203PreregDone}
            >
              등록했습니다. 출시되면 이 이메일로 알려 드립니다.
            </span>
          </p>
        )}
      </div>
      {phase !== "done" && (
        <form
          noValidate
          aria-busy={loading}
          onSubmit={handleSubmit}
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
              data-ux-key={uxKeys.multiUnitUtilitySplitterI203PreregEmail}
              // type=email 이면 브라우저 말풍선이 제출을 막아 형식 오류 문장이 안 보인다
              type="text"
              inputMode="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              readOnly={loading}
              aria-invalid={error === "format"}
              aria-describedby={error === "format" ? errorId : undefined}
              onChange={(event) => setEmail(event.target.value)}
              className={`${fieldClass} ${
                error === "format" ? errorBorderClass : "border border-hairline"
              }`}
            />
            {error === "format" && (
              <FieldError
                id={errorId}
                uxKey={uxKeys.multiUnitUtilitySplitterI203PreregError}
                message={FORMAT_ERROR}
              />
            )}
            {error === "save" && (
              <p className="flex gap-1.5 text-label break-keep text-error">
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
                  <path d="M2.5 7.75a11 11 0 0 1 15 0" />
                  <path d="M5 10.5a7.25 7.25 0 0 1 10 0" />
                  <path d="M7.5 13.25a3.75 3.75 0 0 1 5 0" />
                  <path d="M10 16v.01" />
                  <path d="M3.5 3.5l13 13" />
                </svg>
                <span
                  role="alert"
                  data-ux-key={
                    uxKeys.multiUnitUtilitySplitterI203PreregSaveError
                  }
                >
                  저장하지 못했습니다. 연결을 확인하고 다시 등록해 주세요.
                </span>
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            data-ux-key={uxKeys.multiUnitUtilitySplitterI203PreregSubmit}
            className="h-13 w-full rounded-control bg-action text-body font-bold text-on-action outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:bg-divider disabled:text-ink-muted"
          >
            {loading ? "신청 보내는 중" : "출시 알림 신청"}
          </button>
          <p className="text-label break-keep text-ink-muted">
            이메일은 출시 알림을 보내는 데만 씁니다.
          </p>
        </form>
      )}
    </div>
  );
}
