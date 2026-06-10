import React from 'react'
import { exportWinnersCSV } from '../utils/storage'

const STATUS_LABELS = {
  pending: { text: '待确认', cls: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' },
  present: { text: '已到场', cls: 'text-green-400 bg-green-500/10 border-green-500/30' },
  forfeited: { text: '已弃奖', cls: 'text-red-400 bg-red-500/10 border-red-500/30' },
}

export default function InfoPanel({ currentPrize, winners, availableCount, totalCount, onPresent, onForfeit }) {
  const activeWinners = winners.filter(w => w.status !== 'forfeited')
  const forfeitedWinners = winners.filter(w => w.status === 'forfeited')

  const groupedWinners = activeWinners.reduce((acc, w) => {
    if (!acc[w.prize]) acc[w.prize] = []
    acc[w.prize].push(w)
    return acc
  }, {})

  const groupedForfeited = forfeitedWinners.reduce((acc, w) => {
    if (!acc[w.prize]) acc[w.prize] = []
    acc[w.prize].push(w)
    return acc
  }, {})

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
            <p className="text-2xl font-bold text-yellow-400">{activeWinners.length}</p>
            <p className="text-xs text-gray-400">已中奖</p>
          </div>
          <div className="p-2 rounded-lg bg-gray-800/50 text-center">
            <p className="text-2xl font-bold text-red-400">{forfeitedWinners.length}</p>
            <p className="text-xs text-gray-400">弃奖</p>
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
                    {list.map((w, i) => {
                      const st = STATUS_LABELS[w.status] || STATUS_LABELS.pending
                      return (
                        <div key={i} className="text-sm px-2 py-1 rounded bg-gray-800/30">
                          <div className="flex items-center justify-between">
                            <span>{w.name}</span>
                            <div className="flex items-center gap-2">
                              <span className={`text-xs px-1.5 py-0.5 rounded border ${st.cls}`}>
                                {st.text}
                              </span>
                              <span className="text-xs text-gray-500">{w.time}</span>
                            </div>
                          </div>
                          {w.status === 'pending' && (
                            <div className="flex gap-2 mt-1">
                              <button onClick={() => onPresent?.(w.name, w.prize)}
                                      className="flex-1 text-xs py-1 bg-green-600/40 hover:bg-green-500/50
                                               rounded transition-colors font-bold">
                                ✅ 到场
                              </button>
                              <button onClick={() => onForfeit?.(w.name, w.prize)}
                                      className="flex-1 text-xs py-1 bg-gray-600/40 hover:bg-gray-500/50
                                               rounded transition-colors font-bold">
                                🚫 弃奖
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

        {forfeitedWinners.length > 0 && (
          <section>
            <h3 className="text-sm text-gray-400 mb-2">🚫 弃奖记录</h3>
            <div className="space-y-3">
              {Object.entries(groupedForfeited).map(([prize, list]) => (
                <div key={prize}>
                  <p className="text-xs font-bold mb-1" style={{ color: list[0]?.prizeColor }}>
                    {prize}
                  </p>
                  <div className="space-y-1">
                    {list.map((w, i) => (
                      <div key={i} className="flex items-center justify-between text-sm
                                              px-2 py-1 rounded bg-red-900/10 border border-red-500/10">
                        <span className="text-gray-400 line-through">{w.name}</span>
                        <span className="text-xs text-gray-500">{w.forfeitTime || w.time}</span>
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
