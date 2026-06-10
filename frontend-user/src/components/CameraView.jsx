import React, { useState } from 'react'
import { useModal } from './CustomModal'

const gestureLabels = {
  open_palm: '✋ 五指张开 → 抽奖',
  fist: '✊ 握拳 → 缩放球体',
  fist_move: '👊 移动拳头 → 加速',
  wave: '👋 挥手 → 重置',
}

export default function CameraView({ videoRef, isActive, gesture, loading, error, onStart, onStop }) {
  const { showTip } = useModal()
  const [permissionDenied, setPermissionDenied] = useState(false)

  const handleStart = async () => {
    try {
      const permission = await navigator.permissions?.query({ name: 'camera' }).catch(() => null)
      if (permission?.state === 'denied') {
        setPermissionDenied(true)
        await showTip({
          title: '📷 摄像头权限被拒绝',
          message: '手势控制需要使用摄像头。请在浏览器设置中允许本网站访问摄像头，然后刷新页面重试。\n\n您也可以使用键盘快捷键来控制：\n• 空格键 → 开始抽奖\n• R 键 → 重置\n• F 键 → 全屏\n• ↑↓ 键 → 调节速度',
        })
        return
      }
    } catch {
      // permissions API 不可用，继续尝试
    }
    setPermissionDenied(false)
    onStart()
  }

  const friendlyError = (err) => {
    if (!err) return null
    if (err.includes('NotAllowedError') || err.includes('Permission')) {
      return '摄像头权限被拒绝，请在浏览器设置中允许访问'
    }
    if (err.includes('NotFoundError') || err.includes('Requested device not found')) {
      return '未检测到摄像头设备'
    }
    if (err.includes('NotReadableError')) {
      return '摄像头被其他应用占用'
    }
    if (err.includes('fetch') || err.includes('network') || err.includes('Failed to')) {
      return '手势模型加载失败，请检查网络连接'
    }
    return err
  }

  return (
    <div className="fixed bottom-4 left-[19rem] z-40">
      {/* 手势识别提示 — 绝对定位，避免挤压摄像头布局 */}
      {isActive && gesture && gestureLabels[gesture] && (
        <div className="absolute left-1/2 -translate-x-1/2 -top-10 px-2 py-1 bg-gray-800/90
                      backdrop-blur rounded-md border border-yellow-400/30 text-center whitespace-nowrap">
          <p className="text-xs text-yellow-300 leading-tight">
            {gestureLabels[gesture] || gesture}
          </p>
        </div>
      )}

      <div className="relative w-48 h-36 rounded-xl overflow-hidden border border-gray-600/50
                      bg-gray-900/80 backdrop-blur shadow-xl">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
          style={{ transform: 'scaleX(-1)', display: isActive ? 'block' : 'none' }}
        />

        {!isActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {loading ? (
              <div className="text-center">
                <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent
                              rounded-full animate-spin mx-auto mb-2" />
                <p className="text-xs text-gray-400">
                  {error ? '加载中...' : '加载手势模型...'}
                </p>
                <p className="text-xs text-gray-500 mt-1">首次加载可能较慢</p>
              </div>
            ) : (
              <>
                <p className="text-xs text-gray-400 mb-2">📷 手势控制</p>
                <button
                  onClick={handleStart}
                  className="px-3 py-1 bg-blue-600/80 hover:bg-blue-500 rounded-lg
                           text-xs transition-colors"
                >
                  {permissionDenied ? '重新请求权限' : '启用摄像头'}
                </button>
              </>
            )}
          </div>
        )}

        {isActive && (
          <button
            onClick={onStop}
            className="absolute top-1 right-1 w-5 h-5 bg-red-600/80 rounded-full
                     flex items-center justify-center text-xs hover:bg-red-500"
            aria-label="关闭摄像头"
          >
            ✕
          </button>
        )}

        {error && !loading && (
          <div className="absolute bottom-0 left-0 right-0 bg-red-900/80 px-2 py-1">
            <p className="text-xs text-red-300 truncate">{friendlyError(error)}</p>
          </div>
        )}
      </div>
    </div>
  )
}
