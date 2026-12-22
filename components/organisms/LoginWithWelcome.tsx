import { useEffect, useState } from 'react'
import Auth from './Auth'
import type { MessageKey } from '@/i18n/messages'

/** Props for LoginWithWelcome Component */
type Notice = {
  type: 'success' | 'error'
  textKey: MessageKey
  allowResend?: boolean
}

/**
 * LoginWithWelcome Component
 * @returns LoginWithWelcome Component
 */
export function LoginWithWelcome() {
  const [notice, setNotice] = useState<Notice | null>(null)

  useEffect(() => {
    // 認証リンク経由の遷移を検知して、ログイン画面に結果を表示
    const handleAuthCallbackNotice = () => {
      if (typeof window === 'undefined') return
      /** 現在のURLを取得 */
      const currentUrl = new URL(window.location.href)
      const queryType = currentUrl.searchParams.get('type')
      const queryAccessToken = currentUrl.searchParams.get('access_token')
      const queryCode = currentUrl.searchParams.get('code')
      const queryTokenHash = currentUrl.searchParams.get('token_hash')
      const queryError = currentUrl.searchParams.get('error')
      const queryErrorDescription = currentUrl.searchParams.get('error_description')
      /** ハッシュを取得 */
      const hash = window.location.hash
      const hashParams = new URLSearchParams(hash.substring(1))
      const hashAccessToken = hashParams.get('access_token')
      const hashType = hashParams.get('type')
      const hashCode = hashParams.get('code')
      const hashTokenHash = hashParams.get('token_hash')
      const hashError = hashParams.get('error')
      const hashErrorDescription = hashParams.get('error_description')
      /** タイプを取得 */
      const type = hashType || queryType
      /** アクセストークンを取得 */
      const accessToken = hashAccessToken || queryAccessToken
      /** エラーを取得 */
      const error = hashError || queryError
      /** エラー説明を取得 */
      const errorDescription = hashErrorDescription || queryErrorDescription
      /** リカバリーの場合 */

      if (type === 'recovery') {
        /** リカバリーのURLを取得 */
        const target = new URL('/reset-password', window.location.origin)
        /** ハッシュを取得 */
        if (window.location.hash) {
          target.hash = window.location.hash.replace(/^#/, '')
        }
        if (window.location.search) {
          const params = new URLSearchParams(window.location.search)
          params.forEach((value, key) => {
            target.searchParams.set(key, value)
          })
        }
        window.location.replace(target.toString())
        return
      }
      /** 認証コールバックかどうか */
      const isAuthCallback =
        type === 'email' ||
        type === 'signup' ||
        Boolean(accessToken) ||
        Boolean(queryCode || hashCode) ||
        Boolean(queryTokenHash || hashTokenHash) ||
        Boolean(error)
      /** 認証コールバックではない場合 */
      if (!isAuthCallback) return

      /** エラーがある場合 */
      if (error) {
        /** エラーを正規化 */
        const normalized = `${error} ${errorDescription || ''}`.toLowerCase()
        const isExpired = normalized.includes('expired') || normalized.includes('otp_expired')
        /** 通知を設定 */
        setNotice({
          type: 'error',
          textKey: isExpired ? 'auth.verifyExpired' : 'auth.verifyFailed',
          allowResend: true,
        })
      } else {
        /** 通知を設定 */
        setNotice({
          type: 'success',
          textKey: 'auth.verifySuccess',
        })
      }
      /** ログイン画面にリダイレクト */
      window.history.replaceState(null, '', '/login')
    }
    /** 認証コールバックを検知 */
    handleAuthCallbackNotice()
  }, [])

  return <Auth notice={notice} />
}
