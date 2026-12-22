import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabaseClient'
import { useRouter } from 'next/router'
import { signIn, useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { AiOutlineLogin } from 'react-icons/ai'
import { Input } from '@/components/atoms/Input'
import { useLocale } from '@/contexts/LocaleContext'
import type { MessageKey } from '@/i18n/messages'

/** Props for Auth Component */
interface AuthProps {
  disableAutoRedirect?: boolean
  notice?: {
    type: 'success' | 'error'
    textKey: MessageKey
    allowResend?: boolean
  } | null
}

/**
 * Auth Component
 * @param disableAutoRedirect - 自動リダイレクトを無効にするかどうか
 * @param notice - 通知
 * @returns Auth Component
 */
export default function Auth({ disableAutoRedirect = false, notice = null }: AuthProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [allowResend, setAllowResend] = useState(false)
  const [resendMessage, setResendMessage] = useState('')
  const [resendMessageType, setResendMessageType] = useState<'success' | 'error'>('success')
  const [resending, setResending] = useState(false)
  const router = useRouter()
  const { data: session, status } = useSession()
  const { t } = useLocale()
  /** 自動リダイレクト */
  useEffect(() => {
    if (!disableAutoRedirect && status === 'authenticated') {
      router.replace('/')
    }
  }, [disableAutoRedirect, status, router])
  /** 通知を設定 */
  useEffect(() => {
    setAllowResend(Boolean(notice?.allowResend))
  }, [notice])

  /** リダイレクトURLを取得 */
  const getRedirectUrl = (): string => {
    if (typeof window === 'undefined') return '/login?type=email'
    return `${window.location.origin}/login?type=email`
  }
  /** 確認メールを再送信 */
  const handleResendConfirmationEmail = async () => {
    setResendMessage('')
    setResendMessageType('success')
    const targetEmail = email.trim()
    /** メールアドレスがない場合 */
    if (!targetEmail) {
      setResendMessage(t('auth.resendNeedEmail'))
      setResendMessageType('error')
      return
    }
    /** 再送信中 */
    setResending(true)
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: targetEmail,
        options: {
          emailRedirectTo: getRedirectUrl(),
        },
      })
      /** エラーがある場合 */
      if (error) {
        setResendMessage(t('auth.resendFailed', { message: error.message }))
        setResendMessageType('error')
      } else {
        /** 再送信成功 */
        setResendMessage(t('auth.resendSuccess'))
        setResendMessageType('success')
      }
    } catch (error) {
      /** エラーがある場合 */
      const message = error instanceof Error ? error.message : t('auth.unknownError')
      setResendMessage(t('auth.resendFailed', { message }))
      setResendMessageType('error')
    } finally {
      setResending(false)
    }
  }

  /**
   * ログインを処理
   * @returns ログインを処理
   */
  const handleAuth = async (e?: React.FormEvent) => {
    e?.preventDefault()
    /** メールアドレスがない場合 */
    if (!email || !password) {
      setMessage(t('auth.emailRequiredBoth'))
      return
    }
    /** ローディング中 */
    setLoading(true)
    setMessage('')
    setResendMessage('')
    setResendMessageType('success')
    setAllowResend(false)
    /** ログインを処理 */
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })
      /** エラーがある場合 */
      if (result?.error) {
        const err = result.error
        /** メールアドレスが確認されていない場合 */
        if (
          err.includes('Email not confirmed') ||
          err.toLowerCase().includes('email not confirmed')
        ) {
          setMessage(t('auth.emailNotConfirmed'))
          setAllowResend(true)
        /** ログイン資格情報が無効な場合 */
        } else if (
          err.includes('Invalid login credentials') ||
          err.toLowerCase().includes('invalid login credentials')
        ) {
          setMessage(t('auth.invalidCredentials'))
        /** ログイン資格情報が無効な場合 */
        } else if (err === 'CredentialsSignin') {
          setMessage(t('auth.invalidCredentials'))
        /** エラーがある場合 */
        } else {
          setMessage(t('auth.loginError', { message: err }))
        }
      /** ログイン成功 */
      } else if (result?.ok) {
        router.push('/')
      }
      /** エラーがある場合 */
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : t('auth.unknownError')
      setMessage(t('auth.genericError', { message: msg }))
    } finally {
      setLoading(false)
    }
  }
  /** ローディング中かセッションがある場合 */
  if (status === 'loading' || session) {
    return null
  }
  /** Render */
  return (
    <div className="auth">
      <div className="authForm">
        <Image src="/img/logo.webp" alt="logo" width={60} height={60} />
        <div className="desc">
          <p>{t('auth.beta')}</p>
        </div>
        <h2>{t('auth.loginTitle')}</h2>
        {/** 通知 */}
        {notice && (
          <div className={`authNotice ${notice.type === 'success' ? 'authNoticeSuccess' : 'authNoticeError'}`}>
            {t(notice.textKey)}
          </div>
        )}
        {/** エラーメッセージ */}
        {message && (
          <div className="errorMessage">
            {message}
          </div>
        )}
        {/** 再送信ボタン */}
        {allowResend && (
          <button type="button" className="linkButton" onClick={handleResendConfirmationEmail} disabled={resending} >
            {resending ? t('auth.resending') : t('auth.resendConfirm')}
          </button>
        )}
        {/** 再送信メッセージ */}
        {resendMessage && (
          <div className={`authNotice ${resendMessageType === 'success' ? 'authNoticeSuccess' : 'authNoticeError'}`}>
            {resendMessage}
          </div>
        )}
        <form onSubmit={(e) => void handleAuth(e)}>
          <Input type="email" placeholder={t('auth.email')} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" disabled={loading} />
          <Input type="password" placeholder={t('auth.password')} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" disabled={loading} />
          <button type="submit" disabled={loading} className={`submitButton ${loading ? 'loading' : ''}`} >
            {!loading && <AiOutlineLogin />}
            <span>{loading ? t('auth.processing') : t('auth.login')}</span>
          </button>
        </form>
        {/** パスワードを忘れた場合 */}
        <p className="signUpButton">
          <Link href="/forgot-password">{t('auth.forgotLink')}</Link>
        </p>
        {/** サインアップボタン */}
        <p className="signUpButton">
          <Link href="/signup">{t('auth.signupLink')}</Link>
        </p>
      </div>
    </div>
  )
}
