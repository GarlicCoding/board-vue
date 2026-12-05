const pad = (n: number) => String(n).padStart(2, '0')

/** 목록용 짧은 날짜(26-12-04) 또는 상세용 전체 날짜(2026-12-04 13:05) */
export function formatDate(iso: string, full = false): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const ymd = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  return full ? `${ymd} ${pad(d.getHours())}:${pad(d.getMinutes())}` : ymd.slice(2)
}

const NEW_PERIOD_MS = 1000 * 60 * 60 * 24 * 3

/** 작성 후 3일 이내인지 */
export function isNew(iso: string, now = Date.now()): boolean {
  return now - new Date(iso).getTime() < NEW_PERIOD_MS
}

export function formatNumber(n: number): string {
  return n.toLocaleString('ko-KR')
}

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return ''
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`
}
