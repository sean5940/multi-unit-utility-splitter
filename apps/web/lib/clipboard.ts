// 숨은 textarea 를 선택해 복사하는 대체 경로. 클립보드 API 를 막는 브라우저를 위한 것이다
function copyBySelection(text: string): boolean {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  try {
    area.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    area.remove();
  }
}

// 복사에 성공하면 true. 클립보드 API 가 없거나 거절하면 대체 경로를 한 번 시도한다
export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 권한 거절이면 아래 대체 경로로 간다
    }
  }
  return copyBySelection(text);
}
