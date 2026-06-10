import React, { useState } from 'react'
import { saveNames } from '../utils/storage'
import { useToast } from './Toast'
import { useModal } from './CustomModal'

export default function NameListEditor({ names, setNames, onClose }) {
  const [search, setSearch] = useState('')
  const [editingIdx, setEditingIdx] = useState(null)
  const [editValue, setEditValue] = useState('')
  const showToast = useToast()
  const { showConfirm } = useModal()

  const filtered = search
    ? names.filter(n => n.includes(search))
    : names

  const handleDelete = (name) => {
    const updated = names.filter(n => n !== name)
    setNames(updated)
    saveNames(updated)
    showToast(`已删除「${name}」`, 'info')
  }

  const handleEdit = (idx) => {
    setEditingIdx(idx)
    setEditValue(names[idx])
  }

  const handleEditSave = () => {
    const trimmed = editValue.trim()
    if (!trimmed) {
      showToast('名字不能为空', 'warning')
      return
    }
    if (trimmed !== names[editingIdx] && names.includes(trimmed)) {
      showToast(`「${trimmed}」已存在，请勿重复添加`, 'warning')
      return
    }
    const updated = [...names]
    updated[editingIdx] = trimmed
    setNames(updated)
    saveNames(updated)
    setEditingIdx(null)
    showToast('修改成功', 'success')
  }

  const handleClearAll = async () => {
    if (names.length === 0) {
      showToast('名单已经是空的', 'info')
      return
    }
    const confirmed = await showConfirm({
      title: '⚠️ 确认清空名单',
      message: `确定要删除全部 ${names.length} 人吗？此操作不可撤销。`,
      type: 'danger',
      confirmText: '全部删除',
      cancelText: '取消',
    })
    if (confirmed) {
      setNames([])
      saveNames([])
      showToast('名单已全部清空', 'info')
    }
  }

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 backdrop-blur-sm"
         onClick={onClose} role="dialog" aria-modal="true" aria-label="名单编辑">
      <div className="relative w-80 max-h-[80vh] flex flex-col rounded-2xl bg-gradient-to-b
                      from-gray-800/95 to-gray-900/95 border border-gray-600/30 shadow-2xl"
           onClick={e => e.stopPropagation()}>
        {/* 头部 */}
        <div className="p-4 border-b border-gray-700/50 flex items-center justify-between shrink-0">
          <h3 className="text-sm font-bold text-white">📋 名单编辑 ({names.length}人)</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-lg" aria-label="关闭">✕</button>
        </div>

        {/* 搜索 + 操作 */}
        <div className="p-3 border-b border-gray-700/30 space-y-2 shrink-0">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="🔍 搜索名字..."
            className="w-full bg-gray-700/60 rounded-lg px-3 py-1.5 text-sm text-white
                       placeholder-gray-400 border border-gray-600/30 focus:border-blue-400/50 focus:outline-none"
          />
          <button onClick={handleClearAll}
                  className="w-full py-1.5 px-3 bg-red-900/50 hover:bg-red-800/50 rounded-lg
                           text-xs transition-colors">
            🗑️ 全部删除
          </button>
        </div>

        {/* 名单列表 */}
        <div className="flex-1 overflow-y-auto p-2 min-h-0">
          {filtered.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">
              {search ? '未找到匹配的名字' : '名单为空'}
            </p>
          ) : (
            <div className="space-y-1">
              {filtered.map((name, displayIdx) => {
                const realIdx = names.indexOf(name)
                const isEditing = editingIdx === realIdx
                return (
                  <div key={`${name}-${realIdx}`}
                       className="flex items-center gap-2 px-2 py-1.5 rounded-lg
                                bg-gray-800/40 hover:bg-gray-700/40 group">
                    {isEditing ? (
                      <>
                        <input
                          value={editValue}
                          onChange={e => setEditValue(e.target.value)}
                          className="flex-1 bg-gray-700 rounded px-2 py-0.5 text-sm text-white
                                   border border-blue-400/50 focus:outline-none"
                          autoFocus
                          onKeyDown={e => {
                            if (e.key === 'Enter') handleEditSave()
                            if (e.key === 'Escape') setEditingIdx(null)
                          }}
                        />
                        <button onClick={handleEditSave}
                                className="text-xs text-green-400 hover:text-green-300 shrink-0">✓</button>
                        <button onClick={() => setEditingIdx(null)}
                                className="text-xs text-gray-400 hover:text-gray-300 shrink-0">✕</button>
                      </>
                    ) : (
                      <>
                        <span className="flex-1 text-sm text-gray-200 truncate">{name}</span>
                        <button onClick={() => handleEdit(realIdx)}
                                className="text-xs text-blue-400 hover:text-blue-300 opacity-0
                                         group-hover:opacity-100 transition-opacity shrink-0"
                                aria-label={`编辑 ${name}`}>
                          ✏️
                        </button>
                        <button onClick={() => handleDelete(name)}
                                className="text-xs text-red-400 hover:text-red-300 opacity-0
                                         group-hover:opacity-100 transition-opacity shrink-0"
                                aria-label={`删除 ${name}`}>
                          🗑️
                        </button>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
