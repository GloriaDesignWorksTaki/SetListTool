import React, { useEffect } from 'react'
import { FiX } from 'react-icons/fi'
import { useLocale } from '@/contexts/LocaleContext'

/** Props for Modal Component */
interface ModalProps {
  isOpen: boolean //開いているかどうか
  onClose: () => void //閉じるボタンをクリックした時の処理
  title?: string //タイトル
  children: React.ReactNode //子要素
  showCloseButton?: boolean //閉じるボタンを表示するかどうか
}

/** Modal Component */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  showCloseButton = true,
}) => {
  const { t } = useLocale()
  /** エスケープキーを押した時の処理 */
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    /** モーダルが開いている時の処理 */
    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    /** コンポーネントがアンマウントされた時の処理 */
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])
  if (!isOpen) return null

  /** Render */
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          {title ? <h2 className="modal-title">{title}</h2> : <span />}
          {showCloseButton && (
            <button type="button" className="modal-close" onClick={onClose} aria-label={t('common.close')} >
              <FiX size={24} />
            </button>
          )}
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}
