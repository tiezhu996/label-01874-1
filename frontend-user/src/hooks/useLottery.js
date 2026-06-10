import { useState, useCallback, useRef } from 'react'
import { saveWinners, loadWinners } from '../utils/storage'
import { getBeijingTime } from '../utils/time'

export function useLottery(names) {
  const [winners, setWinners] = useState(loadWinners)
  const [currentPrize, setCurrentPrize] = useState(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [countdown, setCountdown] = useState(null)
  const [latestWinners, setLatestWinners] = useState([])
  const [rollingNames, setRollingNames] = useState([])
  const [isRolling, setIsRolling] = useState(false)
  const timerRef = useRef(null)
  const rollingRef = useRef(null)

  const availableNames = useCallback(() => {
    const wonNames = new Set(
      winners.filter(w => w.status !== 'forfeited').map(w => w.name)
    )
    return names.filter(n => !wonNames.has(n))
  }, [names, winners])

  // 计算某个奖项已抽出的人数
  const getDrawnCount = useCallback((prizeName) => {
    return winners.filter(w => w.prize === prizeName && w.status !== 'forfeited').length
  }, [winners])

  // 计算某个奖项剩余可抽人数
  const getRemainingQuota = useCallback((prize) => {
    if (!prize) return 0
    return Math.max(0, prize.count - getDrawnCount(prize.name))
  }, [getDrawnCount])

  const startDraw = useCallback((prize) => {
    const pool = availableNames()
    if (pool.length === 0 || !prize) return false

    const remaining = getRemainingQuota(prize)
    if (remaining <= 0) return 'exhausted'

    const drawCount = Math.min(remaining, pool.length)
    if (drawCount === 0) return false

    setCurrentPrize(prize)
    setIsDrawing(true)
    setLatestWinners([])
    setRollingNames([])
    setCountdown(3)

    let count = 3
    timerRef.current = setInterval(() => {
      count--
      setCountdown(count)
      if (count <= 0) {
        clearInterval(timerRef.current)

        // 预先确定中奖者
        const shuffled = [...pool].sort(() => Math.random() - 0.5)
        const selected = shuffled.slice(0, drawCount)

        // 开始滚动高亮阶段
        setIsRolling(true)
        setCountdown(null)

        let rollCount = 0
        const maxRolls = 20
        let interval = 50

        const doRoll = () => {
          rollCount++
          // 随机选取名字高亮（数量与中奖人数相同）
          const randomHighlight = [...pool]
            .sort(() => Math.random() - 0.5)
            .slice(0, drawCount)
          setRollingNames(randomHighlight)

          if (rollCount >= maxRolls) {
            // 滚动结束，显示最终中奖者
            clearTimeout(rollingRef.current)
            setRollingNames([])
            setIsRolling(false)

            const now = getBeijingTime()
            const newWinners = selected.map(name => ({
              name,
              prize: prize.name,
              prizeColor: prize.color,
              time: now,
              status: 'pending',
            }))

            setLatestWinners(newWinners)
            setWinners(prev => {
              const updated = [...prev, ...newWinners]
              saveWinners(updated)
              return updated
            })
            setIsDrawing(false)
          } else {
            // 减速效果：间隔逐渐增大
            interval = 50 + Math.pow(rollCount, 1.8) * 8
            rollingRef.current = setTimeout(doRoll, interval)
          }
        }

        doRoll()
      }
    }, 1000)

    return true
  }, [availableNames, getRemainingQuota])

  const resetDraw = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (rollingRef.current) clearTimeout(rollingRef.current)
    setIsDrawing(false)
    setIsRolling(false)
    setCountdown(null)
    setLatestWinners([])
    setRollingNames([])
    setCurrentPrize(null)
  }, [])

  // 重置指定奖项的中奖记录
  const resetPrizeWinners = useCallback((prizeName) => {
    if (!prizeName) return
    if (timerRef.current) clearInterval(timerRef.current)
    if (rollingRef.current) clearTimeout(rollingRef.current)
    setIsDrawing(false)
    setIsRolling(false)
    setCountdown(null)
    setLatestWinners([])
    setRollingNames([])
    setWinners(prev => {
      const updated = prev.filter(w => w.prize !== prizeName)
      saveWinners(updated)
      return updated
    })
  }, [])

  const clearWinners = useCallback(() => {
    setWinners([])
    setLatestWinners([])
    saveWinners([])
  }, [])

  const confirmPresent = useCallback((name, prizeName) => {
    setWinners(prev => {
      const updated = prev.map(w =>
        w.name === name && w.prize === prizeName && w.status === 'pending'
          ? { ...w, status: 'present' }
          : w
      )
      saveWinners(updated)
      return updated
    })
    setLatestWinners(prev =>
      prev.map(w =>
        w.name === name && w.prize === prizeName && w.status === 'pending'
          ? { ...w, status: 'present' }
          : w
      )
    )
  }, [])

  const forfeitWinner = useCallback((name, prizeName) => {
    setWinners(prev => {
      const updated = prev.map(w =>
        w.name === name && w.prize === prizeName && w.status === 'pending'
          ? { ...w, status: 'forfeited', forfeitTime: getBeijingTime() }
          : w
      )
      saveWinners(updated)
      return updated
    })
    setLatestWinners(prev =>
      prev.map(w =>
        w.name === name && w.prize === prizeName && w.status === 'pending'
          ? { ...w, status: 'forfeited', forfeitTime: getBeijingTime() }
          : w
      )
    )
  }, [])

  return {
    winners,
    currentPrize,
    isDrawing,
    isRolling,
    countdown,
    latestWinners,
    rollingNames,
    availableNames: availableNames(),
    startDraw,
    resetDraw,
    resetPrizeWinners,
    clearWinners,
    setCurrentPrize,
    getRemainingQuota,
    getDrawnCount,
    confirmPresent,
    forfeitWinner,
  }
}
