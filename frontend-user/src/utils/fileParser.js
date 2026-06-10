import Papa from 'papaparse'
import * as XLSX from 'xlsx'

export function parseFile(file) {
  // 常见表头关键词，导入时自动过滤
  const HEADER_KEYWORDS = new Set([
    '姓名', '名字', '名单', 'name', 'names', '序号', '编号',
    'id', 'no', 'number', '部门', 'department', 'dept',
  ])

  const filterHeaders = (list) =>
    list.filter(n => !HEADER_KEYWORDS.has(n.toLowerCase()))

  return new Promise((resolve, reject) => {
    const ext = file.name.split('.').pop().toLowerCase()

    if (ext === 'csv' || ext === 'txt') {
      Papa.parse(file, {
        header: false,
        skipEmptyLines: true,
        complete: (results) => {
          const raw = results.data
            .flat()
            .map(n => n?.toString().trim())
            .filter(n => n && n.length > 0)
          resolve([...new Set(filterHeaders(raw))])
        },
        error: (err) => reject(err),
      })
    } else if (['xlsx', 'xls'].includes(ext)) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const wb = XLSX.read(e.target.result, { type: 'array' })
          const sheet = wb.Sheets[wb.SheetNames[0]]
          const data = XLSX.utils.sheet_to_json(sheet, { header: 1 })
          const raw = data
            .flat()
            .map(n => n?.toString().trim())
            .filter(n => n && n.length > 0)
          resolve([...new Set(filterHeaders(raw))])
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = reject
      reader.readAsArrayBuffer(file)
    } else {
      reject(new Error('不支持的文件格式，请使用 CSV 或 Excel 文件'))
    }
  })
}
