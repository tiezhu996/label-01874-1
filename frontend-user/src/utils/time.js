/**
 * 获取北京时间格式化字符串（无逗号，适合存储和CSV导出）
 */
export function getBeijingTime() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date())

  const partMap = Object.fromEntries(
    parts
      .filter((p) => p.type !== 'literal')
      .map((p) => [p.type, p.value])
  )

  return `${partMap.year}-${partMap.month}-${partMap.day} ${partMap.hour}:${partMap.minute}:${partMap.second}`
}

/**
 * 获取北京时间日期字符串（用于文件名等）
 */
export function getBeijingDateStr() {
  return new Date().toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai' })
}
