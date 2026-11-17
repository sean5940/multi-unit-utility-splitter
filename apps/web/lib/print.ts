import { trackNoticeGenerate } from "./notice";

// 인쇄 대화상자가 열리기 전에 pdf 이벤트를 먼저 보낸다
export function printNotices(unitCount: number): void {
  trackNoticeGenerate("pdf", unitCount);
  window.print();
}
