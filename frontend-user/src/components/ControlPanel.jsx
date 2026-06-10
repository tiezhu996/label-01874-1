import React, { useState, useRef } from 'react'
import { parseFile } from '../utils/fileParser'
import { savePrizes, saveNames } from '../utils/storage'
import { useToast } from './Toast'
import { useModal } from './CustomModal'
import NameListEditor from './NameListEditor'

export default function ControlPanel({
  names, setNames, prizes, setPrizes,
  currentPrize, setCurrentPrize,
  onStartDraw, onReset, isDrawing,
  availableCount, onClearWinners,
  getRemainingQuota,
}) {
  const fileRef = useRef()
  const [editingPrize, setEditingPrize] = useState(null)
  const [showNameEditor, setShowNameEditor] = useState(false)
  const showToast = useToast()
  const { showConfirm, showInput } = useModal()

  const handleFileImport = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const parsed = await parseFile(file)
      setNames(parsed)
      saveNames(parsed)
      showToast(`成功导入 ${parsed.length} 人`, 'success')
    } catch (err) {
      showToast('导入失败: ' + err.message, 'error', 5000)
    }
    e.target.value = ''
  }

  const addPrize = () => {
    const newPrize = {
      id: Date.now(),
      name: `奖项${prizes.length + 1}`,
      count: 1,
      color: '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
    }
    const updated = [...prizes, newPrize]
    setPrizes(updated)
    savePrizes(updated)
    setEditingPrize(newPrize.id)
  }

  const updatePrize = (id, field, value) => {
    const updated = prizes.map(p =>
      p.id === id ? { ...p, [field]: field === 'count' ? Math.max(1, parseInt(value) || 1) : value } : p
    )
    setPrizes(updated)
    savePrizes(updated)
  }

  const removePrize = (id) => {
    const updated = prizes.filter(p => p.id !== id)
    setPrizes(updated)
    savePrizes(updated)
  }

  const handleManualInput = async () => {
    const input = await showInput({
      title: '✏️ 手动输入名单',
      placeholder: '请输入名单，每行一个名字，或用逗号分隔',
      multiline: true,
    })
    if (!input) return
    const parsed = input.split(/[,，\n]/).map(s => s.trim()).filter(Boolean)
    if (parsed.length === 0) {
      showToast('未检测到有效名字，请重新输入', 'warning')
      return
    }
    const existingSet = new Set(names)
    const duplicates = parsed.filter(n => existingSet.has(n))
    const newNames = parsed.filter(n => !existingSet.has(n))
    if (duplicates.length > 0 && newNames.length > 0) {
      showToast(`已跳过 ${duplicates.length} 个重复名字：${duplicates.slice(0, 3).join('、')}${duplicates.length > 3 ? '...' : ''}`, 'warning', 4000)
    } else if (duplicates.length > 0 && newNames.length === 0) {
      showToast(`输入的 ${duplicates.length} 个名字全部已存在，未添加新名字`, 'warning', 4000)
      return
    }
    const merged = [...names, ...newNames]
    setNames(merged)
    saveNames(merged)
    showToast(`成功添加 ${newNames.length} 人`, 'success')
  }

  const handleClearWinners = async () => {
    const confirmed = await showConfirm({
      title: '⚠️ 确认清空',
      message: '确定要清空所有中奖记录吗？此操作不可撤销。',
      type: 'danger',
      confirmText: '确认清空',
      cancelText: '取消',
    })
    if (confirmed) {
      onClearWinners()
      showToast('中奖记录已清空', 'info')
    }
  }

  const handleResetPrize = async () => {
    if (!currentPrize) {
      showToast('请先选择一个奖项', 'warning')
      return
    }
    const confirmed = await showConfirm({
      title: '⚠️ 确认重置',
      message: `确定要重置「${currentPrize.name}」的中奖记录吗？该奖项的所有中奖者将被清除，可重新抽取。`,
      type: 'warning',
      confirmText: '确认重置',
      cancelText: '取消',
    })
    if (confirmed) {
      onReset(true)
      showToast(`「${currentPrize.name}」已重置，可重新抽取`, 'success')
    }
  }

  const handleStartDraw = () => {
    if (!currentPrize) {
      showToast('请先选择一个奖项', 'warning')
      return
    }
    if (names.length === 0) {
      showToast('请先导入抽奖名单', 'warning')
      return
    }
    if (availableCount === 0) {
      showToast('没有剩余可抽奖人员', 'warning')
      return
    }
    if (getRemainingQuota && getRemainingQuota(currentPrize) <= 0) {
      showToast(`「${currentPrize.name}」已抽完，请选择其他奖项`, 'warning')
      return
    }
    onStartDraw(currentPrize)
  }

  return (
    <>
      <div className="w-72 bg-gray-900/90 backdrop-blur-md border-r border-gray-700/50
                      flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-gray-700/50">
          <h2 className="text-lg font-bold bg-gradient-to-r from-yellow-400 to-red-400
                         bg-clip-text text-transparent">
            🎊 抽奖控制台
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <section>
            <h3 className="text-sm text-gray-400 mb-2">📋 名单管理</h3>
            <div className="space-y-2">
              <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls,.txt"
                     onChange={handleFileImport} className="hidden" />
              <button onClick={() => fileRef.current?.click()}
                      className="w-full py-2 px-3 bg-blue-600/80 hover:bg-blue-500 rounded-lg
                               text-sm transition-colors">
                📁 导入名单文件
              </button>
              <button onClick={handleManualInput}
                      className="w-full py-2 px-3 bg-gray-700/80 hover:bg-gray-600 rounded-lg
                               text-sm transition-colors">
                ✏️ 手动输入名单
              </button>
              <button onClick={() => setShowNameEditor(true)}
                      className="w-full py-2 px-3 bg-gray-700/80 hover:bg-gray-600 rounded-lg
                               text-sm transition-colors">
                👥 编辑名单
              </button>
            </div>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-gray-500">
                已导入 <span className="text-yellow-400">{names.length}</span> 人 |
                剩余 <span className="text-green-400">{availableCount}</span> 人
              </p>
              <a href="/示例名单.csv" download
                 className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                📥 下载示例
              </a>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm text-gray-400">🏆 奖项设置</h3>
              <button onClick={addPrize} className="text-xs text-blue-400 hover:text-blue-300">
                + 添加
              </button>
            </div>
            <div className="space-y-2">
              {prizes.map(prize => (
                <div key={prize.id}
                     className={`p-2 rounded-lg border transition-all cursor-pointer
                       ${currentPrize?.id === prize.id
                         ? 'border-yellow-400/50 bg-yellow-400/10'
                         : 'border-gray-700/50 bg-gray-800/50 hover:border-gray-600'}`}
                     onClick={() => !isDrawing && setCurrentPrize(prize)}>
                  {editingPrize === prize.id ? (
                    <div className="space-y-1" onClick={e => e.stopPropagation()}>
                      <input value={prize.name}
                             onChange={e => updatePrize(prize.id, 'name', e.target.value)}
                             className="w-full bg-gray-700 rounded px-2 py-1 text-sm"
                             placeholder="奖项名称" />
                      <div className="flex gap-2">
                        <input type="number" value={prize.count} min={1}
                               onChange={e => updatePrize(prize.id, 'count', e.target.value)}
                               className="flex-1 bg-gray-700 rounded px-2 py-1 text-sm" />
                        <input type="color" value={prize.color}
                               onChange={e => updatePrize(prize.id, 'color', e.target.value)}
                               className="w-8 h-8 rounded cursor-pointer" />
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => setEditingPrize(null)}
                                className="flex-1 text-xs py-1 bg-green-600/50 rounded hover:bg-green-500/50">
                          确定
                        </button>
                        <button onClick={() => removePrize(prize.id)}
                                className="text-xs py-1 px-2 bg-red-600/50 rounded hover:bg-red-500/50">
                          删除
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between"
                         onDoubleClick={(e) => { e.stopPropagation(); setEditingPrize(prize.id) }}>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ background: prize.color }} />
                        <span className="text-sm">{prize.name}</span>
                      </div>
                      <span className="text-xs text-gray-400">
                        {getRemainingQuota && getRemainingQuota(prize) <= 0
                          ? <span className="text-red-400">已抽完</span>
                          : getRemainingQuota
                            ? `${getRemainingQuota(prize)}/${prize.count}名`
                            : `${prize.count}名`}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">双击编辑奖项，单击选择</p>
          </section>

          <section>
            <h3 className="text-sm text-gray-400 mb-2">🎮 抽奖控制</h3>
            <div className="space-y-2">
              <button
                onClick={handleStartDraw}
                disabled={isDrawing}
                className="w-full py-3 px-3 bg-gradient-to-r from-yellow-500 to-red-500
                         hover:from-yellow-400 hover:to-red-400 disabled:opacity-30
                         disabled:cursor-not-allowed rounded-lg text-sm font-bold
                         transition-all pulse-glow"
              >
                {isDrawing ? '🎰 抽奖中...' : '🎯 开始抽奖'}
              </button>
              <button onClick={handleResetPrize}
                      disabled={!currentPrize}
                      className="w-full py-2 px-3 bg-gray-700/80 hover:bg-gray-600 rounded-lg
                               text-sm transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                🔄 重置当前奖项
              </button>
              <button onClick={handleClearWinners}
                      className="w-full py-2 px-3 bg-red-900/50 hover:bg-red-800/50 rounded-lg
                               text-sm transition-colors">
                🗑️ 清空中奖记录
              </button>
            </div>
          </section>
        </div>

        <div className="p-3 border-t border-gray-700/50 text-xs text-gray-500">
          <p>空格: 开始抽奖 | R: 重置 | F: 全屏</p>
        </div>
      </div>

      {showNameEditor && (
        <NameListEditor names={names} setNames={setNames} onClose={() => setShowNameEditor(false)} />
      )}
    </>
  )
}
