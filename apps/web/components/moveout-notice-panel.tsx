"use client";

import { useEffect, useId, useRef, useState } from "react";
import { copyText } from "../lib/clipboard";
import { uxKeys } from "../lib/ux-keys";

const COPIED_VISIBLE_MS = 3000;

const copyButtonClass =
  "h-13 shrink-0 rounded-control bg-action px-5 text-body font-bold text-on-action outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:bg-divider disabled:text-ink-muted";

// 결과 면 바로 아래의 안내 문자 절. 본문이 비면 빈 문장과 막힌 복사 버튼만 둔다
export function MoveoutNoticePanel({
  text,
  onCopied,
}: {
  text: string;
  onCopied: () => void;
}) {
  const id = useId();
  return (
    <section aria-labelledby={`${id}-title`} className="mt-6">
      <h2 id={`${id}-title`} className="text-section font-bold">
        퇴실 정산 안내 문자
      </h2>
      {text === "" ? (
        <>
          <p
            data-ux-key={uxKeys.multiUnitUtilitySplitterI301NoticeEmpty}
            className="mt-3 text-body break-keep text-ink-muted"
          >
            퇴실 몫이 나오면 여기에 안내 문자가 만들어집니다.
          </p>
          <div className="mt-4">
            <button
              type="button"
              data-ux-key={uxKeys.multiUnitUtilitySplitterI301NoticeCopy}
              disabled
              className={copyButtonClass}
            >
              안내 문자 복사
            </button>
          </div>
        </>
      ) : (
        // 본문이 바뀌면 앞 본문의 복사 결과 문구와 글 칸을 지우려고 본문을 key 로 둔다
        <NoticeCopy key={text} text={text} onCopied={onCopied} />
      )}
    </section>
  );
}

function NoticeCopy({
  text,
  onCopied,
}: {
  text: string;
  onCopied: () => void;
}) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  // 두 번째 실패에도 글 칸을 다시 포커스·전체 선택하려고 실패 횟수를 센다
  const [failures, setFailures] = useState(0);
  // 이미 완료 문구가 떠 있을 때 다시 성공해도 3초를 새로 세려고 성공 횟수를 센다
  const [successes, setSuccesses] = useState(0);
  const fallbackRef = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const errorId = `${id}-copy-error`;
  const fallbackId = `${id}-fallback`;

  useEffect(() => {
    if (failures === 0) return;
    fallbackRef.current?.focus();
    fallbackRef.current?.select();
  }, [failures]);

  useEffect(() => {
    if (copyState !== "copied") return;
    const timer = setTimeout(() => setCopyState("idle"), COPIED_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [copyState, successes]);

  async function handleCopy() {
    const ok = await copyText(text);
    if (ok) {
      onCopied();
      setCopyState("copied");
      setSuccesses((count) => count + 1);
    } else {
      setCopyState("failed");
      setFailures((count) => count + 1);
    }
  }

  return (
    <>
      <p
        data-ux-key={uxKeys.multiUnitUtilitySplitterI301NoticePreview}
        className="mt-3 rounded-surface bg-raised p-4 text-body break-keep wrap-break-word whitespace-pre-line text-ink tabular-nums"
      >
        {text}
      </p>
      <div className="mt-4 flex items-start gap-3">
        <button
          type="button"
          data-ux-key={uxKeys.multiUnitUtilitySplitterI301NoticeCopy}
          aria-describedby={copyState === "failed" ? errorId : undefined}
          onClick={handleCopy}
          className={copyButtonClass}
        >
          안내 문자 복사
        </button>
        {/* 완료 문구가 처음 끼워질 때도 스크린 리더가 읽도록 늘 있는 aria-live 영역 안에 둔다 */}
        <div aria-live="polite" className="min-w-0 flex-1 pt-3.5">
          {copyState === "copied" && (
            <p className="flex gap-1.5 text-label text-ink">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="size-5 shrink-0"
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
                data-ux-key={uxKeys.multiUnitUtilitySplitterI301NoticeCopied}
              >
                복사했습니다
              </span>
            </p>
          )}
          {copyState === "failed" && (
            <p className="flex gap-1.5 text-label break-keep text-error">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="size-5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
              >
                <circle cx="10" cy="10" r="7.25" />
                <path d="M10 6.25v4.5M10 13.75v.01" />
              </svg>
              <span
                id={errorId}
                role="alert"
                data-ux-key={uxKeys.multiUnitUtilitySplitterI301NoticeCopyError}
              >
                복사하지 못했습니다. 아래 칸의 글을 직접 선택해 복사해 주세요.
              </span>
            </p>
          )}
        </div>
      </div>
      {copyState === "failed" && (
        <div className="mt-3 flex flex-col gap-1">
          <label
            htmlFor={fallbackId}
            className="text-label font-medium text-ink-muted"
          >
            복사할 안내 문구
          </label>
          <textarea
            ref={fallbackRef}
            id={fallbackId}
            readOnly
            rows={text.split("\n").length}
            value={text}
            data-ux-key={uxKeys.multiUnitUtilitySplitterI301CopyFallback}
            className="w-full resize-none rounded-control border-2 border-action bg-raised p-3 text-body text-ink outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          />
        </div>
      )}
    </>
  );
}
