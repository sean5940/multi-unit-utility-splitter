"use client";

import { useSyncExternalStore } from "react";
import { SettlementForm } from "./settlement-form";

function noopSubscribe(): () => void {
  return () => {};
}

// 서버 HTML 은 빈 상태로 그린다. hydration 이 끝나면 키가 바뀌어 폼을 다시 만들고,
// 그때 폼의 지연 초기값이 브라우저 저장소와 오늘 날짜를 읽는다
export function SettlementScreen() {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  return (
    <SettlementForm key={hydrated ? "client" : "server"} hydrated={hydrated} />
  );
}
