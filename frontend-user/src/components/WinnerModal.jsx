import React, { useEffect } from 'react'
import confetti from 'canvas-confetti'

export default function WinnerModal({ winners, prize, onClose, onPresent, onAbandon }) {
  useEffect(() => {
    if (winners.length === 0) return

    const duration = 3000
    const end = Date.now() + duration
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FF69B4']

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors,
      })
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors,
      })
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
  }, [winners])

  if (winners.length === 0) return null

  const getStatusLabel = (status) => {
    switch (status) {
      case 'present':
        return { text: '✓ 已到场', color: 'text-green-400', bg: 'bg-green-500/20' }
      case 'abandoned':
        return { text: '✗ 已弃奖', color: 'text-red-400', bg: 'bg-red-500/20' }
      default:
        return { text: '待确认', color: 'text-yellow-400', bg: 'bg-yellow-500/20' }
    }
  }

  const allConfirmed = winners.every(w => w.status === 'present' || w.status === 'abandoned')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
         onClick={onClose} role="dialog" aria-modal="true" aria-label="中奖结果">
      <div className="relative max-w-lg w-full mx-4 p-8 rounded-2xl bg-gradient-to-b
                      from-gray-800/95 to-gray-900/95 border border-yellow-400/30
                      shadow-2xl winner-entrance"
           onClick={e => e.stopPropagation()}>
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-5xl">🎉</div>
                
        <div className="text-center mt-4">
          <h2 className="text-sm text-gray-400 mb-1">恭喜获得</h2>
          <h1 className="text-3xl font-bold mb-6"
              style={{ color: prize?.color || '#FFD700' }}>
            {prize?.name || '大奖'}
          </h1>

          <div className="space-y-4 mb-8">
            {winners.map((w, i) => {
              const status = getStatusLabel(w.status)
              const isPending = w.status === 'pending' || !w.status
              return (
                <div key={i}
                     className={`py-4 px-6 rounded-xl border
                               ${isPending ? 'bg-gradient-to-r from-yellow-500/20 to-red-500/20 border-yellow-400/20' : `${status.bg} border-gray-600/30`}
                               winner-entrance`}
                     style={{ animationDelay: `${i * 0.2}s` }}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🏆</span>
                      <span className="text-2xl font-bold text-white">{w.name}</span>
                    </div>
                    <span className={`text-sm font-bold ${status.color}`}>
                      {status.text}
                    </span>
                  </div>
                  {isPending && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => onPresent?.(w.name, w.time)}
                        className="flex-1 py-2 bg-gradient-to-r from-green-500 to-emerald-500
                                 hover:from-green-400 hover:to-emerald-400 rounded-lg
                                 font-bold text-sm transition-all">
                        ✓ 到场
                      </button>
                      <button
                        onClick={() => onAbandon?.(w.name, w.time)}
                        className="flex-1 py-2 bg-gradient-to-r from-gray-600 to-gray-700
                                 hover:from-gray-500 hover:to-gray-600 rounded-lg
                                 font-bold text-sm transition-all">
                        ✗ 弃奖重抽
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <button onClick={onClose}
                  className={`px-8 py-3 rounded-xl font-bold transition-all
                            ${allConfirmed
                              ? 'bg-gradient-to-r from-yellow-500 to-red-500 hover:from-yellow-400 hover:to-red-400'
                              : 'bg-gray-700 hover:bg-gray-600'}`}>
            {allConfirmed ? '确认' : '稍后确认'}
          </button>
        </div>
      </div>
    </div>
  )
}
