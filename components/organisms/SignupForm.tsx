import { useState } from 'react'
import { supabase } from '@/utils/supabaseClient'
import { useRouter } from 'next/router'
import Image from 'next/image'
import Link from 'next/link'
import { EmailSentModal } from '@/components/molecules/EmailSentModal'
import { PrivacyPolicyModal } from '@/components/molecules/PrivacyPolicyModal'
import { Input } from '@/components/atoms/Input'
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

  /**
   * フォームを検証
   * @returns フォームを検証成功かどうか
   */
  const validateForm = (): boolean => {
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

    if (!validateForm()) {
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
          message.includes('user already registered') ||
          code === 'user_already_registered'
        ) {
          setError(t('auth.emailExists'))
          return
        }

        setError(t('auth.signupError', { message: authError.message }))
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
            <Input value={bandName} onChange={(e) => setBandName(e.target.value)} placeholder={t('auth.bandName')} disabled={loading} /> {/** バンド名 */}
            <Input value={genre} onChange={(e) => setGenre(e.target.value)} placeholder={t('auth.genre')} disabled={loading} /> {/** ジャンル */}
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={`${t('auth.email')}*`} disabled={loading} autoComplete="email" /> {/** メールアドレス */}
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={`${t('auth.password')}*`} disabled={loading} autoComplete="new-password" /> {/** パスワード */}
            <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder={`${t('auth.passwordConfirm')}*`} disabled={loading} autoComplete="new-password" /> {/** パスワード確認 */}
            {/** プライバシーポリシー */}
            <div className="privacyAgree">
              <label>
                <input type="checkbox" checked={privacyAgreed} onChange={(e) => setPrivacyAgreed(e.target.checked)} disabled={loading} />
                <span>
                  {t('auth.privacyAgreePrefix')}
                  <button
                    type="button"
                    className="linkButton"
                    onClick={() => setShowPrivacyModal(true)}
                  >
                    {t('auth.privacyPolicy')}
                  </button>
                  {t('auth.privacyAgreeSuffix')}
                </span>
              </label>
            </div>

            <button type="submit" disabled={loading} className={`submitButton ${loading ? 'loading' : ''}`} >
              <span>{loading ? t('auth.processing') : t('auth.signup')}</span>
            </button>
          </form>
          {/** ログインリンク */}
          <p className="signUpButton">
            <Link href="/login">{t('auth.loginLink')}</Link>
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
