"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "../../lib/clipboard";
import { uxKeys } from "../../lib/ux-keys";

const COPIED_VISIBLE_MS = 3000;

type CopyState = "idle" | "copied" | "error";

// 호실 하나의 안내문 한 장. 첫 줄을 제목으로 두고 나머지 줄은 본문 틀 그대로 줄을 바꿔 보인다.
// onCopied 는 복사에 성공했을 때만 부른다
export function NoticeCard({
  text,
  onCopied,
}: {
  text: string;
  onCopied: () => void;
}) {
  const [title, ...lines] = text.split("\n");
  const bodyRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const [copyState, setCopyState] = useState<CopyState>("idle");

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  async function copy() {
    const copied = await copyText(text);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (copied) {
      setCopyState("copied");
      timerRef.current = window.setTimeout(
        () => setCopyState("idle"),
        COPIED_VISIBLE_MS,
      );
      onCopied();
      return;
    }
    // 복사를 막은 브라우저에서는 본문을 선택해 두어 길게 눌러 복사할 수 있게 한다
    setCopyState("error");
    if (bodyRef.current) {
      window.getSelection()?.selectAllChildren(bodyRef.current);
    }
  }

  return (
    <article
      data-ux-key={uxKeys.multiUnitUtilitySplitter02NoticeCard}
      className="rounded-surface bg-raised p-4"
    >
      <div ref={bodyRef}>
        <h2 className="text-section font-bold">{title}</h2>
        <p className="mt-3 text-body break-keep whitespace-pre-line tabular-nums">
          {lines.join("\n")}
        </p>
      </div>
      <div className="mt-4 flex items-center gap-3 print:hidden">
        <button
          type="button"
          data-ux-key={uxKeys.multiUnitUtilitySplitter02NoticeCopy}
          onClick={copy}
          className="h-11 shrink-0 rounded-control border border-hairline bg-raised px-4 text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action"
        >
          문자 복사
        </button>
        <div role="status" className="flex items-center gap-1 text-label">
          {copyState === "copied" && (
            <>
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4.5 10.5l3.5 3.5 7.5-8" />
              </svg>
              <span data-ux-key={uxKeys.multiUnitUtilitySplitter02NoticeCopied}>
                복사했습니다
              </span>
            </>
          )}
        </div>
      </div>
      {copyState === "error" && (
        <p
          role="alert"
          data-ux-key={uxKeys.multiUnitUtilitySplitter02NoticeCopyError}
          className="mt-2 text-body break-keep text-error print:hidden"
        >
          이 브라우저가 복사를 막았습니다. 위 글을 선택해 두었으니 길게 눌러
          복사해 주세요.
        </p>
      )}
    </article>
  );
}
