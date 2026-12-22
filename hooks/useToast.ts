import { useState, useCallback, useRef, useEffect } from 'react'

/** UseToastReturn type */
interface UseToastReturn {
  message: string
  isVisible: boolean
  showToast: (message: string) => void
  hideToast: () => void
}

/**
 * トースト通知を管理するカスタムフック
 * @returns トーストメッセージ、表示状態、表示・非表示関数
 */
export const useToast = (): UseToastReturn => {
  const [message, setMessage] = useState<string>('')
  const [isVisible, setIsVisible] = useState<boolean>(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  /**
   * トーストを非表示
   * @returns トーストを非表示成功かどうか
   */
  const hideToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setIsVisible(false)
  }, [])

  /**
   * トーストを表示
   * @param msg - トーストメッセージ
   * @returns トーストを表示成功かどうか
   */
  const showToast = useCallback((msg: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }
    setMessage(msg)
    setIsVisible(true)
    /** 3秒後に自動的に非表示 */
    timerRef.current = setTimeout(() => {
      setIsVisible(false)
      timerRef.current = null
    }, 3000)
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  return {
    message,
    isVisible,
    showToast,
    hideToast,
  }
}
