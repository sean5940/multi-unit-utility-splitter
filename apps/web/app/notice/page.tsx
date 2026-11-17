import type { Metadata } from "next";
import { NoticeScreen } from "../../components/notice/notice-screen";
import { SITE_NAME } from "../../lib/site";

// 호실 이름과 금액이 담기는 화면이라 검색에 싣지 않는다
export const metadata: Metadata = {
  title: `세입자 안내문 - ${SITE_NAME}`,
  robots: { index: false },
};

export default function NoticePage() {
  return (
    <main className="mx-auto w-full max-w-content px-4 pt-6 pb-8">
      <NoticeScreen />
    </main>
  );
}
