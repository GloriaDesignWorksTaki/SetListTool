import React, { useState } from 'react'
import { Modal } from '@/components/atoms/Modal'
import { supabase } from '@/utils/supabaseClient'
import { useLocale } from '@/contexts/LocaleContext'

/** Props for EmailSentModal Component */
interface EmailSentModalProps {
  isOpen: boolean
  onClose: () => void
  email: string
}

/**
 * EmailSentModal Component
 * @param isOpen - モーダルが開いているかどうか
 * @param onClose - モーダルを閉じる
 * @param email - メールアドレス
 * @returns EmailSentModal Component
 */
export const EmailSentModal: React.FC<EmailSentModalProps> = ({ isOpen, onClose, email }) => {
  const { t } = useLocale()
  const [resending, setResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)
  const [resendError, setResendError] = useState('')
  /** リダイレクトURLを取得 */
  const getRedirectUrl = (): string => {
    if (typeof window === 'undefined') return '/login?type=email'
    return `${window.location.origin}/login?type=email`
  }
  /** メールを再送信 */
  const handleResend = async () => {
    setResending(true)
    setResendSuccess(false)
    setResendError('')
    /** メールを再送信 */
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
        options: {
          emailRedirectTo: getRedirectUrl(),
        },
      })
      /** エラーがある場合 */
      if (error) {
        setResendError(t('auth.emailResendFailed'))
        setResending(false)
        return
      }
      /** メールを再送信成功 */
      setResendSuccess(true)
      setResending(false)
    } catch {
      /** エラーがある場合 */
      setResendError(t('auth.emailResendFailed'))
      setResending(false)
    }
  }
  /** Render */
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{resendSuccess ? t('auth.emailSentResentTitle') : t('auth.emailSentTitle')}</p>
        <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>{email}</p>
        <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1.5rem' }}>{t('auth.emailSentBody')}</p>
        {resendError && (
          <p style={{ fontSize: '0.9rem', color: 'var(--error-text)', marginBottom: '1rem' }}>
            {resendError}
          </p>
        )}
        <button onClick={handleResend} disabled={resending} className={`submitButton ${resending ? 'loading' : ''}`} style={{ marginTop: '1rem' }} >
          <span>{resending ? t('auth.sending') : t('auth.resendEmail')}</span>
        </button>
      </div>
    </Modal>
  )
}
