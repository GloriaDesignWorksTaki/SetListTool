import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { signOut, useSession } from 'next-auth/react'
import { useBand } from '@/contexts/BandContext'
import { LogoUpload } from '@/components/atoms/LogoUpload'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { Toast } from '@/components/atoms/Toast'
import { LocaleHead } from '@/components/atoms/LocaleHead'
import { LoadingSpinner } from '@/components/atoms/LoadingSpinner'
import { useToast } from '@/hooks/useToast'
import { useLocale } from '@/contexts/LocaleContext'
import { bandService } from '@/services/bandService'
import { logger } from '@/utils/logger'
import { removeBandLogo, uploadBandLogo } from '@/utils/logoStorage'
import { FiSave, FiTrash2 } from 'react-icons/fi'

/**
 * Settings Component
 * @returns Settings Component
 */
export default function Settings() {
  const [bandName, setBandName] = useState('') // バンド名
  const [logoUrl, setLogoUrl] = useState('') // ロゴURL
  const [loading, setLoading] = useState(false) // ローディング中
  const [deleting, setDeleting] = useState(false) // 削除中
  const [deleteConfirm, setDeleteConfirm] = useState('') // 削除確認
  const router = useRouter() // ルーター
  const { t } = useLocale() // ロケール
  const { data: session, status } = useSession() // セッション
  const {
    bandId, // バンドID
    bandName: contextBandName, // コンテキストバンド名
    logoUrl: contextLogoUrl, // コンテキストロゴURL
    loading: bandLoading, // バンドローディング中
    setBandName: setGlobalBandName, // グローバルバンド名
    setLogoUrl: setGlobalLogoUrl, // グローバルロゴURL
    setBandId, // バンドID
    refetch, // リフェッチ
  } = useBand()
  const { message: toastMessage, isVisible: isToastVisible, showToast, hideToast } = useToast() // トースト

  /** コンテキストバンド名とロゴURLを設定 */
  useEffect(() => {
    if (status === 'loading' || bandLoading) {
      return
    }
    /** セッションがない場合 */
    if (!session?.user?.id) {
      router.push('/login')
      return
    }

    /** コンテキストバンド名とロゴURLを設定 */
    setBandName(contextBandName || '')
    setLogoUrl(contextLogoUrl || '')
  }, [session, status, router, bandLoading, contextBandName, contextLogoUrl])

  /**
   * バンド名とロゴURLを更新
   * @param nextLogoUrl - 保存するロゴURL
   * @returns バンド名とロゴURLを更新成功かどうか
   */
  const persistBand = async (nextLogoUrl: string | null) => {
    /** セッションがない場合 */
    if (!session?.user?.id) {
      showToast(t('settings.toast.loginRequired'))
      router.push('/login')
      return
    }

    /** 現在のバンドID */
    let currentBandId = bandId
    /** 現在のバンドIDがある場合 */
    if (currentBandId) {
      /** ロゴURLを保存 */
      await bandService.update(currentBandId, {
        name: bandName,
        logo_url: nextLogoUrl,
      })
    } else {
      /** バンドを作成 */
      const created = await bandService.create(
        session.user.id,
        bandName,
        nextLogoUrl || undefined,
        session.user.genre || undefined
      )
      currentBandId = created.id
      /** 現在のバンドIDを設定 */
      setBandId(created.id)
    }

    /** 次のロゴURLを設定 */
    const savedLogo = nextLogoUrl || ''
    setLogoUrl(savedLogo)
    setGlobalLogoUrl(savedLogo)
    setGlobalBandName(bandName)
    showToast(currentBandId && bandId ? t('settings.toast.updated') : t('settings.toast.bandSaved'))
    await refetch()
  }

  /**
   * バンド名を更新
   * @returns バンド名を更新成功かどうか
   */
  const handleUpdateBandName = async () => {
    try {
      setLoading(true)
      await persistBand(logoUrl.trim() !== '' ? logoUrl : null)
    } catch (error) {
      logger.error('設定の保存に失敗しました:', error)
      showToast(t('settings.toast.saveFailed'))
    } finally {
      setLoading(false)
    }
  }

  const handleLogoSelect = async (file: File) => {
    if (!session?.user?.id) {
      showToast(t('settings.toast.loginRequired'))
      router.push('/login')
      return
    }
    try {
      setLoading(true)
      const uploadedUrl = await uploadBandLogo(session.user.id, file)
      setLogoUrl(uploadedUrl)
      await persistBand(uploadedUrl)
    } catch (error) {
      logger.error('ロゴのアップロードに失敗しました:', error)
      const code = error instanceof Error ? error.message : ''
      if (code === 'too_large') {
        showToast(t('logo.tooLarge'))
      } else if (code === 'not_image') {
        showToast(t('logo.notImage'))
      } else {
        showToast(t('logo.uploadFailed'))
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogoRemove = async () => {
    if (!session?.user?.id) return
    try {
      setLoading(true)
      await removeBandLogo(session.user.id)
      setLogoUrl('')
      await persistBand(null)
    } catch (error) {
      logger.error('ロゴの削除に失敗しました:', error)
      showToast(t('settings.toast.saveFailed'))
    } finally {
      setLoading(false)
    }
  }

  /**
   * ローカルキャッシュをクリア
   * @returns ローカルキャッシュをクリア成功かどうか
   */
  const clearLocalCaches = () => {
    if (typeof window === 'undefined') return
    try {
      const keys: string[] = []
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i)
        if (key) keys.push(key)
      }
      keys.forEach((key) => {
        if (key.startsWith('setlist_') || key.startsWith('setlist_v2_') || key.startsWith('bandName_')) {
          sessionStorage.removeItem(key)
        }
      })
      const localKeys: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key) localKeys.push(key)
      }
      localKeys.forEach((key) => {
        if (key.startsWith('bandName_')) {
          localStorage.removeItem(key)
        }
      })
    } catch {
      // ignore
    }
  }

  /**
   * アカウントを削除
   * @returns アカウントを削除成功かどうか
   */
  const handleDeleteAccount = async () => {
    /** 削除確認がDELETEではない場合 */
    if (deleteConfirm !== 'DELETE') {
      showToast(t('settings.toast.typeDelete'))
      return
    }

    /** 削除確認を表示 */
    const ok = window.confirm(t('settings.toast.deleteConfirm'))
    if (!ok) return

    /** 削除中 */
    setDeleting(true)
    try {
      /** アカウントを削除 */
      const response = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: 'DELETE' }),
      })
      /** データを取得 */
      const data = (await response.json()) as { ok?: boolean; error?: string }
      /** 削除に失敗した場合 */
      if (!response.ok || !data.ok) {
        throw new Error(data.error || t('settings.toast.deleteFailed'))
      }

      /** ローカルキャッシュをクリア */
      clearLocalCaches()
      /** サインアウト */
      await signOut({ redirect: false })
      /** ログイン画面にリダイレクト */
      router.push('/login')
    } catch (error) {
      logger.error('Account deletion error:', error)
      showToast(error instanceof Error ? error.message : t('settings.toast.deleteFailed'))
    } finally {
      setDeleting(false)
    }
  }

  /** ローディング中の場合 */
  if (status === 'loading' || bandLoading) {
    return (
      <main>
        <div className="setlistLoading">
          <LoadingSpinner size="large" />
          <p>{t('common.loading')}</p>
        </div>
      </main>
    )
  }

  /** Render */
  return (
    <>
      <main>
        <LocaleHead titleKey="meta.settingsTitle" descriptionKey="meta.settingsDescription" />
        <Toast message={toastMessage} isVisible={isToastVisible} onClose={hideToast} />
        <section>
          <div className="wrapper">
            <div className="block">
              <h2>{t('settings.bandName')}</h2>
              <Input id="bandName" value={bandName} onChange={(e) => setBandName(e.target.value)} placeholder={t('settings.bandNamePlaceholder')} disabled={loading || deleting} />
            </div>
            <div className="block">
              <LogoUpload
                onLogoSelect={handleLogoSelect}
                onLogoRemove={handleLogoRemove}
                currentLogo={logoUrl && logoUrl.trim() !== '' ? logoUrl : undefined}
              />
            </div>
            <div className="block">
              <Button className="submitButton" onClick={() => void handleUpdateBandName()} text={loading ? t('common.saving') : t('settings.update')} icon={<FiSave />} disabled={loading || deleting} />
            </div>
            <div className="block dangerZone">
              <h2>{t('settings.deleteAccount')}</h2>
              <p className="desc">
                {t('settings.deleteDesc')}
              </p>
              <Input value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} placeholder={t('settings.deleteConfirmPlaceholder')} disabled={deleting} />
              <Button className="submitButton secondary" onClick={() => void handleDeleteAccount()} text={deleting ? t('settings.deleting') : t('settings.deleteAccount')} icon={<FiTrash2 />} disabled={deleting || deleteConfirm !== 'DELETE'}/>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
