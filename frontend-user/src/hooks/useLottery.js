import { useState, useCallback, useRef } from 'react'
import { saveWinners, loadWinners, saveForfeitRecords, loadForfeitRecords } from '../utils/storage'
import { getBeijingTime } from '../utils/time'

export function useLottery(names) {
  const [winners, setWinners] = useState(loadWinners)
  const [forfeitRecords, setForfeitRecords] = useState(loadForfeitRecords)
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
      winners
        .filter(w => w.status === 'attended' || w.status === 'pending')
        .map(w => w.name)
    )
    return names.filter(n => !wonNames.has(n))
  }, [names, winners])

  const getDrawnCount = useCallback((prizeName) => {
    return winners.filter(w => w.prize === prizeName && (w.status === 'attended' || w.status === 'pending')).length
  }, [winners])
      
  const getPendingCount = useCallback((prizeName) => {
    return winners.filter(w => w.prize === prizeName && w.status === 'pending').length
  }, [winners])
  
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
      
        const shuffled = [...pool].sort(() => Math.random() - 0.5)
        const selected = shuffled.slice(0, drawCount)
      
        setIsRolling(true)
        setCountdown(null)
      
        let rollCount = 0
        const maxRolls = 20
        let interval = 50
          
        const doRoll = () => {
          rollCount++
          const randomHighlight = [...pool]
            .sort(() => Math.random() - 0.5)
            .slice(0, drawCount)
          setRollingNames(randomHighlight)
          
          if (rollCount >= maxRolls) {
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
            interval = 50 + Math.pow(rollCount, 1.8) * 8
            rollingRef.current = setTimeout(doRoll, interval)
          }
        }
  
        doRoll()
      }
    }, 1000)

    return true
  }, [availableNames, getRemainingQuota])
  
  const confirmAttended = useCallback((winnerName) => {
    setWinners(prev => {
      const updated = prev.map(w =>
        w.name === winnerName && w.status === 'pending'
          ? { ...w, status: 'attended' }
          : w
      )
      saveWinners(updated)
      return updated
    })
    setLatestWinners(prev => prev.filter(w => w.name !== winnerName))
  }, [])
  
  const confirmForfeited = useCallback((winner) => {
    const now = getBeijingTime()
    const forfeitRecord = {
      name: winner.name,
      prize: winner.prize,
      prizeColor: winner.prizeColor,
      originalTime: winner.time,
      time: now,
    }
  
    setForfeitRecords(prev => {
      const updated = [...prev, forfeitRecord]
      saveForfeitRecords(updated)
      return updated
    })
  
    setWinners(prev => {
      const updated = prev.map(w =>
        w.name === winner.name && w.status === 'pending'
          ? { ...w, status: 'forfeited' }
          : w
      )
      saveWinners(updated)
      return updated
    })
    setLatestWinners(prev => prev.filter(w => w.name !== winner.name))
  }, [])
  
  const confirmAllAttended = useCallback(() => {
    setWinners(prev => {
      const updated = prev.map(w =>
        w.status === 'pending' ? { ...w, status: 'attended' } : w
      )
      saveWinners(updated)
      return updated
    })
    setLatestWinners([])
  }, [])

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
    setForfeitRecords([])
    setLatestWinners([])
    saveWinners([])
    saveForfeitRecords([])
  }, [])

  return {
    winners,
    forfeitRecords,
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
    getPendingCount,
    confirmAttended,
    confirmForfeited,
    confirmAllAttended,
  }
}
