import React, { useEffect } from 'react'
import confetti from 'canvas-confetti'

export default function WinnerModal({ winners, prize, onClose, onPresent, onForfeit }) {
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

  useEffect(() => {
    const allConfirmed = winners.length > 0 && winners.every(w => w.status !== 'pending')
    if (allConfirmed) return
    const handler = (e) => e.preventDefault()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [winners])

  if (winners.length === 0) return null

  const allConfirmed = winners.every(w => w.status !== 'pending')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
         role="dialog" aria-modal="true" aria-label="中奖结果">
      <div className="relative max-w-lg w-full mx-4 p-8 rounded-2xl bg-gradient-to-b
                      from-gray-800/95 to-gray-900/95 border border-yellow-400/30
                      shadow-2xl winner-entrance">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-5xl">🎉</div>

        <div className="text-center mt-4">
          <h2 className="text-sm text-gray-400 mb-1">恭喜获得</h2>
          <h1 className="text-3xl font-bold mb-6"
              style={{ color: prize?.color || '#FFD700' }}>
            {prize?.name || '大奖'}
          </h1>

          <div className="space-y-3 mb-8">
            {winners.map((w, i) => (
              <div key={i}
                   className="py-3 px-6 rounded-xl
                            bg-gradient-to-r from-yellow-500/20 to-red-500/20
                            border border-yellow-400/20 winner-entrance"
                   style={{ animationDelay: `${i * 0.2}s` }}>
                <div className="text-2xl font-bold text-white mb-3">
                  🏆 {w.name}
                </div>
                {w.status === 'pending' && (
                  <div className="flex gap-3 justify-center">
                    <button onClick={() => onPresent?.(w.name, w.prize)}
                            className="px-5 py-2 bg-gradient-to-r from-green-500 to-emerald-600
                                     hover:from-green-400 hover:to-emerald-500
                                     rounded-lg text-sm font-bold transition-all
                                     shadow-lg shadow-green-500/20">
                      ✅ 到场
                    </button>
                    <button onClick={() => onForfeit?.(w.name, w.prize)}
                            className="px-5 py-2 bg-gradient-to-r from-gray-600 to-gray-700
                                     hover:from-gray-500 hover:to-gray-600
                                     rounded-lg text-sm font-bold transition-all
                                     shadow-lg shadow-gray-500/20">
                      🚫 弃奖
                    </button>
                  </div>
                )}
                {w.status === 'present' && (
                  <span className="inline-block px-4 py-1 rounded-full text-xs font-bold
                                 bg-green-500/20 text-green-400 border border-green-500/30">
                    ✅ 已到场
                  </span>
                )}
                {w.status === 'forfeited' && (
                  <span className="inline-block px-4 py-1 rounded-full text-xs font-bold
                                 bg-red-500/20 text-red-400 border border-red-500/30">
                    🚫 已弃奖
                  </span>
                )}
              </div>
            ))}
          </div>

          <button onClick={onClose}
                  className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-red-500
                           hover:from-yellow-400 hover:to-red-400 rounded-xl
                           font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  disabled={!allConfirmed}>
            {allConfirmed ? '确认' : '请确认所有中奖者状态'}
          </button>
        </div>
      </div>
    </div>
  )
}
