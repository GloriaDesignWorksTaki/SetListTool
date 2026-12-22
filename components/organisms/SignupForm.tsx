import { useState } from 'react'
import { supabase } from '@/utils/supabaseClient'
import { useRouter } from 'next/router'
import Image from 'next/image'
import { EmailSentModal } from '@/components/molecules/EmailSentModal'
import { PrivacyPolicyModal } from '@/components/molecules/PrivacyPolicyModal'
import { validateSignupForm, type SignupFormData } from '@/utils/validation'
import { useLocale } from '@/contexts/LocaleContext'

/**
 * SignupForm Component
 * @returns SignupForm Component
 */
export default function SignupForm() {
  const [bandName, setBandName] = useState('')
  const [genre, setGenre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [privacyAgreed, setPrivacyAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showEmailSentModal, setShowEmailSentModal] = useState(false)
  const [showPrivacyModal, setShowPrivacyModal] = useState(false)
  const router = useRouter()
  const { t } = useLocale()

  /** CheckEmailApiResponse type */
  type CheckEmailApiResponse = {
    exists?: boolean
    error?: string
    errorCode?:
      | 'method_not_allowed'
      | 'email_required'
      | 'missing_supabase_url'
      | 'missing_service_role_key'
      | 'supabase_admin_error'
      | 'unexpected_error'
  }

  /**
   * メールアドレスが存在するかどうかをチェック
   * @param errorCode - エラーコード
   * @returns メールアドレスが存在するかどうか
   */
  const getEmailCheckErrorMessage = (errorCode?: CheckEmailApiResponse['errorCode']): string => {
    if (errorCode === 'missing_service_role_key' || errorCode === 'missing_supabase_url') {
      return t('auth.emailCheckConfigMissing')
    }
    return t('auth.emailCheckFailed')
  }

  /**
   * メールアドレスが存在するかどうかをチェック
   * @param emailToCheck - チェックするメールアドレス
   * @returns メールアドレスが存在するかどうか
   */
  const checkEmailExists = async (emailToCheck: string): Promise<{ exists: boolean; fallbackMessage?: string }> => {
    const response = await fetch('/api/auth/check-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: emailToCheck }),
    })

    const data: CheckEmailApiResponse = await response.json().catch(() => ({}))
    if (!response.ok) {
      return {
        exists: false,
        fallbackMessage: getEmailCheckErrorMessage(data.errorCode),
      }
    }

    return { exists: Boolean(data.exists) }
  }

  /**
   * フォームを検証
   * @returns フォームを検証成功かどうか
   */
  const validateForm = async (): Promise<boolean> => {
    const formData: SignupFormData = {
      bandName,
      genre,
      email,
      password,
      confirmPassword,
      privacyAgreed,
    }

    const result = validateSignupForm(formData)
    if (!result.isValid && result.errorKey) {
      setError(t(result.errorKey))
      return false
    }

    const emailCheck = await checkEmailExists(email)
    if (emailCheck.exists) {
      setError(t('auth.emailExists'))
      return false
    }

    if (emailCheck.fallbackMessage) {
      setError(emailCheck.fallbackMessage)
    }

    return true
  }

  /**
   * リダイレクトURLを取得
   * @returns リダイレクトURL
   */
  const getRedirectUrl = (): string => {
    if (typeof window === 'undefined') return '/login?type=email'
    return `${window.location.origin}/login?type=email`
  }

  /**
   * フォームを送信
   * @param e - イベント
   * @returns フォームを送信成功かどうか
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!(await validateForm())) {
      setLoading(false)
      return
    }

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            band_name: bandName,
            genre: genre || null,
          },
          emailRedirectTo: getRedirectUrl(),
        },
      })

      if (authError) {
        setLoading(false)

        const message = authError.message?.toLowerCase?.() ?? ''
        const code = (authError as { code?: string; status?: string }).code
          ?? (authError as { code?: string; status?: string }).status
          ?? ''

        if (
          message === 'user already registered'.toLowerCase() ||
          message.includes('user already registered') ||
          code === 'user_already_registered'
        ) {
          setError(t('auth.emailExists'))
          return
        }

        const debugInfo =
          process.env.NODE_ENV === 'development'
            ? ` (code: ${code || 'unknown'})`
            : ''
        setError(`${t('auth.signupError', { message: authError.message })}${debugInfo}`)
        return
      }

      if (!authData || !authData.user) {
        setLoading(false)
        setError(t('auth.signupFailed'))
        return
      }

      setLoading(false)
      setShowEmailSentModal(true)
    } catch (error: unknown) {
      setLoading(false)
      const message = error instanceof Error ? error.message : t('auth.unknownError')
      setError(t('auth.genericError', { message }))
    }
  }

  /**
   * メール送信完了モーダルを閉じる
   * @returns メール送信完了モーダルを閉じる成功かどうか
   */
  const handleEmailSentModalClose = () => {
    setShowEmailSentModal(false)
    router.push('/login')
  }

  /** Render */
  return (
    <>
      <div className="auth">
        <div className="authForm">
          <Image src="/img/logo.webp" alt="logo" width={60} height={60} />
          <h2>{t('auth.signupTitle')}</h2>
          {/** エラーメッセージ */}
          {error && (
            <div className="errorMessage">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <input type="text" placeholder={t('auth.bandName')} value={bandName} onChange={(e) => setBandName(e.target.value)} className="input" disabled={loading} /> {/** バンド名 */}
            <input type="text" placeholder={t('auth.genre')} value={genre} onChange={(e) => setGenre(e.target.value)} className="input" disabled={loading} /> {/** ジャンル */}
            <input type="email" placeholder={`${t('auth.email')}*`} value={email} onChange={(e) => setEmail(e.target.value)} className="input" disabled={loading} /> {/** メールアドレス */}
            <input type="password" placeholder={`${t('auth.password')}*`} value={password} onChange={(e) => setPassword(e.target.value)} className="input" disabled={loading} /> {/** パスワード */}
            <input type="password" placeholder={`${t('auth.passwordConfirm')}*`} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="input" disabled={loading} /> {/** パスワード確認 */}
            {/** プライバシーポリシー */}
            <div style={{ marginTop: '1rem', marginBottom: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" checked={privacyAgreed} onChange={(e) => setPrivacyAgreed(e.target.checked)} disabled={loading} style={{ marginRight: '0.5rem' }} />
                <span style={{ fontSize: '0.9rem' }}>
                  {t('auth.privacyAgreePrefix')}
                  <span
                    onClick={(e) => {
                      e.preventDefault()
                      setShowPrivacyModal(true)
                    }}
                    style={{ color: 'var(--primary-color)', textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    {t('auth.privacyPolicy')}
                  </span>
                  {t('auth.privacyAgreeSuffix')}
                </span>
              </label>
            </div>

            <button type="submit" disabled={loading} className={`submitButton ${loading ? 'loading' : ''}`} >
              <span>{loading ? t('auth.processing') : t('auth.signup')}</span>
            </button>
          </form>
          {/** ログインリンク */}
          <p className="signUpButton" onClick={() => router.push('/login')}>
            {t('auth.loginLink')}
          </p>
        </div>
      </div>
      {/** メール送信完了モーダル */}
      <EmailSentModal
        isOpen={showEmailSentModal}
        onClose={handleEmailSentModalClose}
        email={email}
      />
      {/** プライバシーポリシーモーダル */}
      <PrivacyPolicyModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
    </>
  )
}
