import React from 'react'
import { exportWinnersCSV } from '../utils/storage'

export default function InfoPanel({ currentPrize, winners, availableCount, totalCount, onPresent, onAbandon }) {
  const activeWinners = winners.filter(w => w.status === 'present' || w.status === 'pending' || !w.status)
  const abandonedWinners = winners.filter(w => w.status === 'abandoned')

  const groupedActive = activeWinners.reduce((acc, w) => {
    if (!acc[w.prize]) acc[w.prize] = []
    acc[w.prize].push(w)
    return acc
  }, {})

  const groupedAbandoned = abandonedWinners.reduce((acc, w) => {
    if (!acc[w.prize]) acc[w.prize] = []
    acc[w.prize].push(w)
    return acc
  }, {})

  const presentCount = winners.filter(w => w.status === 'present').length
  const abandonedCount = winners.filter(w => w.status === 'abandoned').length
  const pendingCount = winners.filter(w => !w.status || w.status === 'pending').length

  const getStatusBadge = (status) => {
    switch (status) {
      case 'present':
        return <span className="text-xs px-1.5 py-0.5 rounded bg-green-500/20 text-green-400">到场</span>
      case 'abandoned':
        return <span className="text-xs px-1.5 py-0.5 rounded bg-red-500/20 text-red-400">弃奖</span>
      default:
        return <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-400">待确认</span>
    }
  }

  return (
    <div className="w-64 bg-gray-900/90 backdrop-blur-md border-l border-gray-700/50
                    flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-gray-700/50">
        <h2 className="text-lg font-bold">📊 信息面板</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <section className="p-3 rounded-lg bg-gray-800/50 border border-gray-700/30">
          <h3 className="text-sm text-gray-400 mb-1">当前奖项</h3>
          {currentPrize ? (
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ background: currentPrize.color }} />
              <span className="text-lg font-bold" style={{ color: currentPrize.color }}>
                {currentPrize.name}
              </span>
              <span className="text-xs text-gray-400">({currentPrize.count}名)</span>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">请选择奖项</p>
          )}
        </section>

        <section className="grid grid-cols-2 gap-2">
          <div className="p-2 rounded-lg bg-gray-800/50 text-center">
            <p className="text-2xl font-bold text-blue-400">{totalCount}</p>
            <p className="text-xs text-gray-400">总人数</p>
          </div>
          <div className="p-2 rounded-lg bg-gray-800/50 text-center">
            <p className="text-2xl font-bold text-green-400">{availableCount}</p>
            <p className="text-xs text-gray-400">剩余</p>
          </div>
          <div className="p-2 rounded-lg bg-gray-800/50 text-center">
            <p className="text-2xl font-bold text-yellow-400">{winners.length}</p>
            <p className="text-xs text-gray-400">总中奖</p>
          </div>
          <div className="p-2 rounded-lg bg-gray-800/50 text-center">
            <p className="text-2xl font-bold text-green-400">{presentCount}</p>
            <p className="text-xs text-gray-400">已到场</p>
          </div>
          <div className="p-2 rounded-lg bg-gray-800/50 text-center">
            <p className="text-2xl font-bold text-red-400">{abandonedCount}</p>
            <p className="text-xs text-gray-400">已弃奖</p>
          </div>
          <div className="p-2 rounded-lg bg-gray-800/50 text-center">
            <p className="text-2xl font-bold text-yellow-400">{pendingCount}</p>
            <p className="text-xs text-gray-400">待确认</p>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm text-gray-400">🎉 中奖名单</h3>
            {winners.length > 0 && (
              <button onClick={() => exportWinnersCSV(winners)}
                      className="text-xs text-blue-400 hover:text-blue-300">
                导出CSV
              </button>
            )}
          </div>
          {Object.keys(groupedActive).length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">暂无中奖记录</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(groupedActive).map(([prize, list]) => (
                <div key={prize}>
                  <p className="text-xs font-bold mb-1" style={{ color: list[0]?.prizeColor }}>
                    {prize}
                  </p>
                  <div className="space-y-1">
                    {list.map((w, i) => {
                      const isPending = !w.status || w.status === 'pending'
                      return (
                        <div key={i} className={`text-sm px-2 py-1.5 rounded gap-2
                                                ${isPending ? 'bg-yellow-500/10 border border-yellow-400/30' : 'bg-gray-800/30'}`}>
                          <div className="flex items-center justify-between">
                            <span className="truncate flex-1">{w.name}</span>
                            {getStatusBadge(w.status)}
                          </div>
                          {isPending && (
                            <div className="flex gap-1 mt-1.5">
                              <button
                                onClick={() => onPresent?.(w.name, w.time)}
                                className="flex-1 py-1 bg-green-500/30 hover:bg-green-500/50
                                         rounded text-xs text-green-300 font-medium
                                         transition-colors">
                                ✓ 到场
                              </button>
                              <button
                                onClick={() => onAbandon?.(w.name, w.time)}
                                className="flex-1 py-1 bg-gray-600/50 hover:bg-gray-600
                                         rounded text-xs text-gray-300 font-medium
                                         transition-colors">
                                ✗ 弃奖
                              </button>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {abandonedWinners.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm text-gray-400">📝 弃奖记录</h3>
              <span className="text-xs text-red-400">{abandonedCount}人</span>
            </div>
            <div className="space-y-3">
              {Object.entries(groupedAbandoned).map(([prize, list]) => (
                <div key={prize}>
                  <p className="text-xs font-bold mb-1" style={{ color: list[0]?.prizeColor }}>
                    {prize}
                  </p>
                  <div className="space-y-1">
                    {list.map((w, i) => (
                      <div key={i} className="text-xs px-2 py-1.5 rounded bg-red-900/20
                                              border border-red-500/20">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-300 truncate">{w.name}</span>
                          <span className="text-red-400">弃奖</span>
                        </div>
                        <div className="text-gray-500 mt-0.5">
                          弃奖时间: {w.abandonTime || '-'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
