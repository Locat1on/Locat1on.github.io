const DAY_MS = 86_400_000

function parseLocalDateParts(value: string): [number, number, number] {
  const [y, m, d] = value.slice(0, 10).split('-').map(Number)
  return [y || 1970, (m || 1) - 1, d || 1]
}

/** 日历日差：使用 UTC 零点对齐，避免夏令时造成的小数天偏差 */
export function calendarDaysUntil(targetDate: string, now: Date = new Date()): number {
  const [ty, tm, td] = parseLocalDateParts(targetDate)
  return Math.round(
    (Date.UTC(ty, tm, td) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / DAY_MS,
  )
}
