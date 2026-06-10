import React from 'react'
import { exportWinnersCSV } from '../utils/storage'

export default function InfoPanel({ currentPrize, winners, availableCount, totalCount }) {
  const groupedWinners = winners.reduce((acc, w) => {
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
          <div className="p-2 rounded-lg bg-gray-800/50 text-center col-span-2">
            <p className="text-2xl font-bold text-yellow-400">{winners.length}</p>
            <p className="text-xs text-gray-400">已中奖</p>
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
                    {list.map((w, i) => (
                      <div key={i} className="flex items-center justify-between text-sm
                                              px-2 py-1 rounded bg-gray-800/30">
                        <span>{w.name}</span>
                        <span className="text-xs text-gray-500">{w.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
