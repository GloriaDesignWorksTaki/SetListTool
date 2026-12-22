import { useState, useCallback } from 'react'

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

  /**
   * トーストを表示
   * @param msg - トーストメッセージ
   * @returns トーストを表示成功かどうか
   */
  const showToast = useCallback((msg: string) => {
    setMessage(msg)
    setIsVisible(true)
    /** 3秒後に自動的に非表示 */
    setTimeout(() => {
      setIsVisible(false)
    }, 3000)
  }, [])

  /**
   * トーストを非表示
   * @returns トーストを非表示成功かどうか
   */
  const hideToast = useCallback(() => {
    setIsVisible(false)
  }, [])

  return {
    message,
    isVisible,
    showToast,
    hideToast,
  }
}

