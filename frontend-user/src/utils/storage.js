const STORAGE_KEYS = {
  NAMES: 'lottery_names',
  PRIZES: 'lottery_prizes',
  WINNERS: 'lottery_winners',
  FORFEIT_RECORDS: 'lottery_forfeit_records',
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
    return data ? JSON.parse(data) : []
  } catch { return [] }
}

export function saveForfeitRecords(records) {
  localStorage.setItem(STORAGE_KEYS.FORFEIT_RECORDS, JSON.stringify(records))
}

export function loadForfeitRecords() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.FORFEIT_RECORDS)
    return data ? JSON.parse(data) : []
  } catch { return [] }
}

export function exportWinnersCSV(winners, forfeitRecords = []) {
  const header = '奖项,姓名,中奖时间,状态\n'
  const rows = winners.map(w => {
    const safePrize = escapeCSV(w.prize || '')
    const safeName = escapeCSV(w.name || '')
    const safeTime = escapeCSV(toExcelText(w.time || ''))
    let status = '到场'
    if (w.status === 'pending') status = '待确认'
    else if (w.status === 'forfeited') status = '弃奖'
    const safeStatus = escapeCSV(status)
    return `${safePrize},${safeName},${safeTime},${safeStatus}`
  }).join('\n')
  let csv = '\uFEFF' + header + rows

  if (forfeitRecords.length > 0) {
    csv += '\n\n弃奖记录\n'
    csv += '奖项,姓名,弃奖时间\n'
    csv += forfeitRecords.map(r => {
      const safePrize = escapeCSV(r.prize || '')
      const safeName = escapeCSV(r.name || '')
      const safeTime = escapeCSV(toExcelText(r.time || ''))
      return `${safePrize},${safeName},${safeTime}`
    }).join('\n')
  }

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
