'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { signOut, useSession } from 'next-auth/react'
import { useBand } from '@/contexts/BandContext'
import { LogoUpload } from '@/components/atoms/LogoUpload'
import { Button } from '@/components/atoms/Button'
import { Toast } from '@/components/atoms/Toast'
import { LocaleHead } from '@/components/atoms/LocaleHead'
import { LoadingSpinner } from '@/components/atoms/LoadingSpinner'
import { useToast } from '@/hooks/useToast'
import { useLocale } from '@/contexts/LocaleContext'
import { bandService } from '@/services/bandService'
import { logger } from '@/utils/logger'
import { FiSave, FiTrash2 } from 'react-icons/fi'

export default function Settings() {
  const [bandName, setBandName] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const router = useRouter()
  const { t } = useLocale()
  const { data: session, status } = useSession()
  const {
    bandId,
    bandName: contextBandName,
    logoUrl: contextLogoUrl,
    loading: bandLoading,
    setBandName: setGlobalBandName,
    setLogoUrl: setGlobalLogoUrl,
    setBandId,
    refetch,
  } = useBand()
  const { message: toastMessage, isVisible: isToastVisible, showToast, hideToast } = useToast()

  useEffect(() => {
    if (status === 'loading' || bandLoading) {
      return
    }

    if (!session?.user?.id) {
      router.push('/login')
      return
    }

    setBandName(contextBandName || '')
    setLogoUrl(contextLogoUrl || '')
  }, [session, status, router, bandLoading, contextBandName, contextLogoUrl])

  const handleUpdateBandNameWithLogo = async (logoUrlToSave: string) => {
    try {
      setLoading(true)

      if (!session?.user?.id) {
        showToast(t('settings.toast.loginRequired'))
        router.push('/login')
        return
      }

      const logoUrlForSave = logoUrlToSave && logoUrlToSave.trim() !== '' ? logoUrlToSave : null
      let currentBandId = bandId

      if (currentBandId) {
        await bandService.update(currentBandId, {
          name: bandName,
          logo_url: logoUrlForSave || undefined,
        })
      } else {
        const created = await bandService.create(
          session.user.id,
          bandName,
          logoUrlForSave || undefined,
          session.user.genre || undefined
        )
        currentBandId = created.id
        setBandId(created.id)
      }

      const nextLogo = logoUrlForSave || ''
      setLogoUrl(nextLogo)
      setGlobalLogoUrl(nextLogo)
      setGlobalBandName(bandName || 'No Band Name')
      showToast(currentBandId && bandId ? t('settings.toast.updated') : t('settings.toast.bandSaved'))
      await refetch()
    } catch (error) {
      logger.error('設定の保存に失敗しました:', error)
      showToast(t('settings.toast.saveFailed'))
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateBandName = async () => {
    await handleUpdateBandNameWithLogo(logoUrl)
  }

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

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') {
      showToast(t('settings.toast.typeDelete'))
      return
    }

    const ok = window.confirm(t('settings.toast.deleteConfirm'))
    if (!ok) return

    setDeleting(true)
    try {
      const response = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: 'DELETE' }),
      })
      const data = (await response.json()) as { ok?: boolean; error?: string }
      if (!response.ok || !data.ok) {
        throw new Error(data.error || t('settings.toast.deleteFailed'))
      }

      clearLocalCaches()
      await signOut({ redirect: false })
      router.push('/login')
    } catch (error) {
      logger.error('Account deletion error:', error)
      showToast(error instanceof Error ? error.message : t('settings.toast.deleteFailed'))
    } finally {
      setDeleting(false)
    }
  }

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

  return (
    <>
      <main>
        <LocaleHead titleKey="meta.settingsTitle" descriptionKey="meta.settingsDescription" />
        <Toast
          message={toastMessage}
          isVisible={isToastVisible}
          onClose={hideToast}
        />
        <section>
          <div className="wrapper">
            <div className="block">
              <h2>{t('settings.bandName')}</h2>
              <input
                id="bandName"
                type="text"
                value={bandName}
                onChange={(e) => setBandName(e.target.value)}
                className="input"
                placeholder={t('settings.bandNamePlaceholder')}
                disabled={loading || deleting}
              />
            </div>
            <div className="block">
              <LogoUpload
                onLogoUpload={(url) => {
                  setLogoUrl(url)
                  void handleUpdateBandNameWithLogo(url)
                }}
                currentLogo={logoUrl && logoUrl.trim() !== '' ? logoUrl : undefined}
              />
            </div>
            <div className="block">
              <Button
                className="submitButton"
                onClick={handleUpdateBandName}
                text={loading ? t('common.saving') : t('settings.update')}
                icon={<FiSave />}
                disabled={loading || deleting}
              />
            </div>

            <div className="block dangerZone">
              <h2>{t('settings.deleteAccount')}</h2>
              <p className="desc">
                {t('settings.deleteDesc')}
              </p>
              <input
                type="text"
                className="input"
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder={t('settings.deleteConfirmPlaceholder')}
                disabled={deleting}
              />
              <Button
                className="submitButton secondary"
                onClick={() => void handleDeleteAccount()}
                text={deleting ? t('settings.deleting') : t('settings.deleteAccount')}
                icon={<FiTrash2 />}
                disabled={deleting || deleteConfirm !== 'DELETE'}
              />
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
