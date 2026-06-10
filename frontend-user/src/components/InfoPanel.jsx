import React from 'react'
import { exportWinnersCSV } from '../utils/storage'

const STATUS_META = {
  pending: { label: '待确认', color: '#FFD700', icon: '⏳' },
  attended: { label: '已到场', color: '#4ADE80', icon: '✅' },
  declined: { label: '已弃奖', color: '#9CA3AF', icon: '🚫' },
}

export default function InfoPanel({
  currentPrize, winners, availableCount, totalCount, onResolveWinner,
}) {
  // 仅有效中奖者按奖项分组（不含弃奖）
  const activeWinners = winners.filter(w => w.attended !== 'declined')
  const declinedWinners = winners.filter(w => w.attended === 'declined')

  const groupedWinners = activeWinners.reduce((acc, w) => {
    if (!acc[w.prize]) acc[w.prize] = []
    acc[w.prize].push(w)
    return acc
  }, {})

  const attendedCount = winners.filter(w => w.attended === 'attended').length
  const pendingCount = winners.filter(w => !w.attended || w.attended === 'pending').length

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
            <p className="text-2xl font-bold text-emerald-400">{attendedCount}</p>
            <p className="text-xs text-gray-400">已到场</p>
          </div>
          <div className="p-2 rounded-lg bg-gray-800/50 text-center">
            <p className="text-2xl font-bold text-gray-400">{declinedWinners.length}</p>
            <p className="text-xs text-gray-400">已弃奖</p>
          </div>
          {pendingCount > 0 && (
            <div className="p-2 rounded-lg bg-gray-800/50 text-center col-span-2">
              <p className="text-2xl font-bold text-yellow-400">{pendingCount}</p>
              <p className="text-xs text-gray-400">待确认到场</p>
            </div>
          )}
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
          {Object.keys(groupedWinners).length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">暂无中奖记录</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(groupedWinners).map(([prize, list]) => (
                <div key={prize}>
                  <p className="text-xs font-bold mb-1" style={{ color: list[0]?.prizeColor }}>
                    {prize}
                  </p>
                  <div className="space-y-1">
                    {list.map((w) => {
                      const status = w.attended || 'pending'
                      const meta = STATUS_META[status]
                      return (
                        <div key={w.id || `${w.name}-${w.time}`}
                             className="px-2 py-1 rounded bg-gray-800/30 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              <span>{w.name}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full"
                                    style={{
                                      color: meta.color,
                                      background: `${meta.color}1A`,
                                      border: `1px solid ${meta.color}40`,
                                    }}
                                    title={meta.label}>
                                {meta.icon} {meta.label}
                              </span>
                            </span>
                            <span className="text-xs text-gray-500">{w.time}</span>
                          </div>
                          {status === 'pending' && onResolveWinner && (
                            <div className="flex gap-1 mt-1">
                              <button onClick={() => onResolveWinner(w.id, 'attended')}
                                      className="flex-1 text-[11px] py-0.5 rounded
                                               bg-green-600/40 hover:bg-green-500/60">
                                到场
                              </button>
                              <button onClick={() => onResolveWinner(w.id, 'declined')}
                                      className="flex-1 text-[11px] py-0.5 rounded
                                               bg-gray-600/40 hover:bg-gray-500/60">
                                弃奖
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

        {declinedWinners.length > 0 && (
          <section>
            <h3 className="text-sm text-gray-400 mb-2">🚫 弃奖记录</h3>
            <div className="space-y-1">
              {declinedWinners.map((w) => (
                <div key={w.id || `${w.name}-${w.time}`}
                     className="flex items-center justify-between px-2 py-1 rounded
                              bg-gray-800/20 text-sm text-gray-400 line-through
                              decoration-gray-500/60">
                  <span className="flex items-center gap-1">
                    <span>{w.name}</span>
                    <span className="text-[10px] no-underline" style={{ color: w.prizeColor }}>
                      ({w.prize})
                    </span>
                  </span>
                  <span className="text-xs no-underline">{w.statusTime || w.time}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
