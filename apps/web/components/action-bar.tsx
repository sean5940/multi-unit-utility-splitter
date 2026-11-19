"use client";

import { useRef, type JSX, type ReactNode } from "react";
import { useRootSizeVar } from "../lib/consent-layout";

export interface ActionBarProps {
  uxKey: string;
  children: ReactNode;
}

// 합계와 주 행동을 담는 검은 하단 바. 흐름 안에 둘지 화면 아래에 고정할지는 globals.css 가
// <html data-consent> 를 보고 정한다. 높이는 --action-bar-h 로 써서 본문 아래 여백에 쓴다
export function ActionBar({ uxKey, children }: ActionBarProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  useRootSizeVar(ref, "--action-bar-h");

  return (
    <div
      ref={ref}
      data-action-bar
      data-ux-key={uxKey}
      className="z-10 bg-panel text-on-panel focus-on-panel dark:border-t dark:border-divider"
    >
      <div className="content-frame flex flex-col">{children}</div>
    </div>
  );
}
