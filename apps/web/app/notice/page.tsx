import type { Metadata } from "next";
import { NoticeView } from "../../components/notice/notice-view";
import { SITE_NAME } from "../../lib/site";

// 안내문은 사용자 저장소의 정산으로만 그려지는 화면이라 검색에 올리지 않는다(사이트맵에도 없다)
export const metadata: Metadata = {
  title: `세입자 안내문 - ${SITE_NAME}`,
  robots: { index: false },
};

export default function NoticePage() {
  return (
    <main className="mx-auto w-full max-w-content px-4 pt-6 pb-8">
      <NoticeView />
    </main>
  );
}
