"use client";

import { useEffect, useRef, type ReactNode } from "react";

// 동의 띠와 하단 바를 화면 아래에 겹쳐 쌓는다. 높이를 --dock-h 로 써 두면
// globals.css 가 그만큼 본문 아래 여백과 스크롤 여백을 둬 목록 끝 칸이 가려지지 않는다
export function BottomDock({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dock = ref.current;
    if (!dock) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.setProperty("--dock-h", `${dock.offsetHeight}px`);
    });
    observer.observe(dock);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--dock-h");
    };
  }, []);

  return (
    <div
      ref={ref}
      className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-content bg-panel text-on-panel focus-on-panel empty:hidden dark:border-t dark:border-divider"
    >
      {children}
    </div>
  );
}
