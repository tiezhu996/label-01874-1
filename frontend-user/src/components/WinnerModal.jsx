import { useEffect } from 'react'
import confetti from 'canvas-confetti'

const STATUS_META = {
  pending: { label: 'Pending', color: '#FFD700' },
  attended: { label: 'Attended', color: '#4ADE80' },
  declined: { label: 'Declined', color: '#9CA3AF' },
}

const STATUS_LABELS = {
  pending: '\u5f85\u786e\u8ba4',
  attended: '\u5df2\u5230\u573a',
  declined: '\u5df2\u5f03\u5956',
}

const HEADING_DESC = '\u8bf7\u4e2d\u5956\u8005\u786e\u8ba4\u662f\u5426\u5230\u573a\uff0c\u5f03\u5956\u5c06\u81ea\u52a8\u653e\u56de\u5956\u6c60'
const TROPHY = '\uD83C\uDFC6'
const PARTY = '\uD83C\uDF89'
const CHECK = '\u2705'
const CROSS = '\uD83D\uDEAB'
const FALLBACK_PRIZE = '\u5927\u5956'
const CONGRATS = '\u606d\u559c\u83b7\u5f97'
const CONFIRM_LABEL = '\u786e\u8ba4'
const NEED_RESOLVE_LABEL = '\u8bf7\u5148\u9009\u62e9\u5230\u573a\u6216\u5f03\u5956'
const ATTENDED_BTN = '\u5230\u573a'
const DECLINED_BTN = '\u5f03\u5956'

export default function WinnerModal({ winners, prize, onClose, onResolve }) {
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

  const allResolved = winners.every(w => w.attended && w.attended !== 'pending')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="winner"
    >
      <div
        className="relative max-w-lg w-full mx-4 p-8 rounded-2xl bg-gradient-to-b from-gray-800/95 to-gray-900/95 border border-yellow-400/30 shadow-2xl winner-entrance"
        onClick={e => e.stopPropagation()}
      >
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-5xl">{PARTY}</div>

        <div className="text-center mt-4">
          <h2 className="text-sm text-gray-400 mb-1">{CONGRATS}</h2>
          <h1
            className="text-3xl font-bold mb-2"
            style={{ color: prize?.color || '#FFD700' }}
          >
            {prize?.name || FALLBACK_PRIZE}
          </h1>
          <p className="text-xs text-gray-400 mb-6">{HEADING_DESC}</p>

          <div className="space-y-3 mb-6">
            {winners.map((w, i) => {
              const status = w.attended || 'pending'
              const meta = STATUS_META[status]
              return (
                <div
                  key={w.id || i}
                  className="py-3 px-5 rounded-xl bg-gradient-to-r from-yellow-500/20 to-red-500/20 border border-yellow-400/20 winner-entrance"
                  style={{ animationDelay: `${i * 0.2}s` }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-white">{TROPHY} {w.name}</span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        color: meta.color,
                        background: `${meta.color}1A`,
                        border: `1px solid ${meta.color}55`,
                      }}
                    >
                      {STATUS_LABELS[status]}
                    </span>
                  </div>
                  {status === 'pending' && onResolve && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => onResolve(w.id, 'attended')}
                        className="flex-1 py-1.5 text-sm rounded-lg bg-green-600/70 hover:bg-green-500 transition-colors font-medium"
                      >
                        {CHECK} {ATTENDED_BTN}
                      </button>
                      <button
                        onClick={() => onResolve(w.id, 'declined')}
                        className="flex-1 py-1.5 text-sm rounded-lg bg-gray-600/70 hover:bg-gray-500 transition-colors font-medium"
                      >
                        {CROSS} {DECLINED_BTN}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <button
            onClick={onClose}
            disabled={!allResolved && !!onResolve}
            className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-red-500 hover:from-yellow-400 hover:to-red-400 rounded-xl font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {allResolved || !onResolve ? CONFIRM_LABEL : NEED_RESOLVE_LABEL}
          </button>
        </div>
      </div>
    </div>
  )
}
