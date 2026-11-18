"use client";

import { useEffect, useId, useRef, useState, type JSX } from "react";
import { copyText } from "../lib/clipboard";
import { trackNoticeGenerate } from "../lib/notice";
import { uxKeys } from "../lib/ux-keys";

export interface NoticeCardProps {
  text: string;
  unitCount: number;
  onGenerated?: () => void;
}

const COPIED_VISIBLE_MS = 3000;

// 호실 한 장. 인쇄하면 카드마다 쪽을 넘긴다.
// 본문 줄은 buildNoticeText 순서를 따른다: 첫 줄은 제목, 끝에서 둘째 줄은 부담액, 마지막 줄은 참고 금액 문장
export function NoticeCard({
  text,
  unitCount,
  onGenerated,
}: NoticeCardProps): JSX.Element {
  const lines = text.split("\n");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  // 두 번째 실패에도 글 칸을 다시 포커스·전체 선택하려고 실패 횟수를 센다
  const [failures, setFailures] = useState(0);
  // 이미 완료 문구가 떠 있을 때 다시 성공해도 3초를 새로 세려고 성공 횟수를 센다
  const [successes, setSuccesses] = useState(0);
  const fallbackRef = useRef<HTMLTextAreaElement>(null);
  const fallbackId = useId();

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

  // 클립보드 쓰기는 클릭과 같은 동기 구간에서 시작해야 브라우저가 허락한다
  async function handleCopy() {
    const ok = await copyText(text);
    if (ok) {
      trackNoticeGenerate("sms", unitCount);
      onGenerated?.();
      setCopyState("copied");
      setSuccesses((count) => count + 1);
    } else {
      setCopyState("failed");
      setFailures((count) => count + 1);
    }
  }

  return (
    <li
      data-ux-key={uxKeys.multiUnitUtilitySplitterI202NoticeCard}
      className="rounded-surface bg-raised p-4 print:break-after-page print:last:break-after-auto"
    >
      <div className="flex flex-col gap-1 text-body break-keep tabular-nums">
        {lines.map((line, index) => {
          if (index === 0) {
            return (
              <p key={index} className="text-section font-bold">
                {line}
              </p>
            );
          }
          if (index === lines.length - 2) {
            return (
              <p key={index} className="mt-2 text-amount font-bold">
                {line}
              </p>
            );
          }
          if (index === lines.length - 1) {
            return (
              <p key={index} className="text-ink-muted">
                {line}
              </p>
            );
          }
          return <p key={index}>{line}</p>;
        })}
      </div>
      <div className="mt-4 flex items-start gap-3 print:hidden">
        <button
          type="button"
          data-ux-key={uxKeys.multiUnitUtilitySplitterI202NoticeCopy}
          onClick={handleCopy}
          className="h-11 shrink-0 rounded-control border border-hairline bg-raised px-4 text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action"
        >
          문자 복사
        </button>
        {/* 완료 문구가 처음 끼워질 때도 스크린 리더가 읽도록 늘 있는 aria-live 영역 안에 둔다 */}
        <div aria-live="polite" className="min-w-0 flex-1 pt-3">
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
                data-ux-key={uxKeys.multiUnitUtilitySplitterI202NoticeCopied}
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
                role="alert"
                data-ux-key={uxKeys.multiUnitUtilitySplitterI202NoticeCopyError}
              >
                복사하지 못했습니다. 아래 칸의 글을 직접 선택해 복사해 주세요.
              </span>
            </p>
          )}
        </div>
      </div>
      {copyState === "failed" && (
        <div className="mt-3 flex flex-col gap-1 print:hidden">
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
            rows={lines.length}
            value={text}
            data-ux-key={uxKeys.multiUnitUtilitySplitterI202CopyFallback}
            className="w-full resize-none rounded-control border-2 border-action bg-raised p-3 text-body text-ink outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-raised"
          />
        </div>
      )}
    </li>
  );
}
