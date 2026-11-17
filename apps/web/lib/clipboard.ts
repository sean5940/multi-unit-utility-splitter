// 클립보드 API 하나만 쓴다. 없거나 거절되면 false 를 돌려주고 다시 시도하지 않는다
export async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
