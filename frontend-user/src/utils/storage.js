const STORAGE_KEYS = {
  NAMES: 'lottery_names',
  PRIZES: 'lottery_prizes',
  WINNERS: 'lottery_winners',
  SETTINGS: 'lottery_settings',
}

function escapeCSV(value = '') {
  return `"${String(value).replace(/"/g, '""')}"`
}

function toExcelText(value = '') {
  // Use formula text wrapper to prevent Excel auto-converting datetime.
  return `="${String(value).replace(/"/g, '""')}"`
}

export function saveNames(names) {
  localStorage.setItem(STORAGE_KEYS.NAMES, JSON.stringify(names))
}

export function loadNames() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.NAMES)
    return data ? JSON.parse(data) : []
  } catch { return [] }
}

export function savePrizes(prizes) {
  localStorage.setItem(STORAGE_KEYS.PRIZES, JSON.stringify(prizes))
}

export function loadPrizes() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PRIZES)
    return data ? JSON.parse(data) : [
      { id: 1, name: '特等奖', count: 1, color: '#FFD700' },
      { id: 2, name: '一等奖', count: 2, color: '#FF6B6B' },
      { id: 3, name: '二等奖', count: 5, color: '#4ECDC4' },
      { id: 4, name: '三等奖', count: 10, color: '#45B7D1' },
    ]
  } catch {
    return []
  }
}

export function saveWinners(winners) {
  localStorage.setItem(STORAGE_KEYS.WINNERS, JSON.stringify(winners))
}

export function loadWinners() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.WINNERS)
    const list = data ? JSON.parse(data) : []
    // 兼容旧数据：未带状态字段的记录视为已到场
    return list.map(w => ({ ...w, attended: w.attended || 'attended' }))
  } catch { return [] }
}

function attendedLabel(status) {
  switch (status) {
    case 'attended': return '已到场'
    case 'declined': return '已弃奖'
    case 'pending':
    default: return '待确认'
  }
}

export function exportWinnersCSV(winners) {
  const header = '奖项,姓名,中奖时间,到场状态,状态更新时间\n'
  const rows = winners.map(w => {
    const safePrize = escapeCSV(w.prize || '')
    const safeName = escapeCSV(w.name || '')
    const safeTime = escapeCSV(toExcelText(w.time || ''))
    const safeStatus = escapeCSV(attendedLabel(w.attended))
    const safeStatusTime = escapeCSV(toExcelText(w.statusTime || ''))
    return `${safePrize},${safeName},${safeTime},${safeStatus},${safeStatusTime}`
  }).join('\n')
  const csv = '\uFEFF' + header + rows
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
  a.download = `中奖名单_${date}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function clearAll() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key))
}
