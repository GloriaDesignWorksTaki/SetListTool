import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useSession } from 'next-auth/react'
import { bandService } from '@/services/bandService'
import { logger } from '@/utils/logger'
import { useSupabaseAuthReady } from '@/contexts/SupabaseAuthContext'

/** Props for BandContext Component */
interface BandContextType {
  bandId: string | null
  bandName: string
  logoUrl: string
  loading: boolean
  error: Error | null
  setBandName: (name: string) => void
  setLogoUrl: (url: string) => void
  setBandId: (id: string | null) => void
  refetch: () => Promise<void>
  /**
   * バンドを確保
   * @param defaultBandName - デフォルトバンド名
   * @returns バンドID
   */
  ensureBand: (defaultBandName?: string) => Promise<string | null>
}

const BandContext = createContext<BandContextType | undefined>(undefined)

/**
 * useBand Hook
 * @returns useBand Hook
 */
export const useBand = () => {
  const context = useContext(BandContext)
  if (context === undefined) {
    throw new Error('useBand must be used within a BandProvider')
  }
  return context
}

/**
 * BandProvider Component
 * @param props - Props for BandProvider Component
 * @returns BandProvider Component
 */
export const BandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bandId, setBandId] = useState<string | null>(null) // バンドID
  const [bandName, setBandName] = useState<string>('') // バンド名
  const [logoUrl, setLogoUrl] = useState<string>('') // ロゴURL
  const [loading, setLoading] = useState(true) // ローディング中
  const [error, setError] = useState<Error | null>(null) // エラー
  const { data: session, status } = useSession() // セッション
  const { ready: supabaseReady } = useSupabaseAuthReady() // Supabase認証準備完了
  const userId = session?.user?.id ?? null // ユーザーID
  const storageKey = userId ? `bandName_${userId}` : null

  /**
   * バンドを適用
   * @param band - バンド
   * @returns バンドを適用成功かどうか
   */
  const applyBand = useCallback(
    (band: { id: string; name: string; logo_url?: string | null } | null) => {
      if (!band) {
        setBandId(null)
        setBandName(storageKey ? localStorage.getItem(storageKey) || '' : '')
        setLogoUrl('')
        return
      }
      /** バンドIDを設定 */
      setBandId(band.id)
      /** バンド名を設定 */
      setBandName(band.name || '')
      setLogoUrl(band.logo_url && band.logo_url.trim() !== '' ? band.logo_url : '')
      if (storageKey && band.name) {
        localStorage.setItem(storageKey, band.name)
      }
    },
    [storageKey]
  )

  /**
   * バンド情報を再取得
   * @returns バンド情報を再取得成功かどうか
   */
  const refetch = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      /** ユーザーIDがない場合 */
      if (!userId) {
        setBandId(null)
        setBandName('')
        setLogoUrl('')
        setLoading(false)
        return
      }

      /** バンド情報を取得 */
      const band = await bandService.getBandByUserId(userId)
      /** バンド情報を適用 */
      applyBand(band)
    } catch (err) {
      /** エラーを設定 */
      const nextError = err instanceof Error ? err : new Error('バンド情報の取得に失敗しました')
      /** エラーをログ */
      logger.error('バンド情報取得エラー:', nextError)
      setError(nextError)
      /** バンド名を設定 */
      if (storageKey) {
        setBandName(localStorage.getItem(storageKey) || '')
      }
    } finally {
      /** ローディング中を解除 */
      setLoading(false)
    }
  }, [userId, applyBand, storageKey])

  /**
   * セッション状態が変化した場合
   * @returns セッション状態が変化した場合
   */
  useEffect(() => {
    if (status === 'loading' || !supabaseReady) {
      /** セッション状態が変化した場合 */
      if (status === 'loading' || (status === 'authenticated' && !supabaseReady)) {
        /** ローディング中を設定 */
        setLoading(true)
      }
      return
    }
    /** バンド情報を再取得 */
    void refetch()
  }, [status, supabaseReady, refetch])

  /**
   * バンド名を更新
   * @param name - バンド名
   * @returns バンド名を更新成功かどうか
   */
  const updateBandName = useCallback(
    (name: string) => {
      setBandName(name)
      /** バンド名を保存 */
      if (storageKey) {
        localStorage.setItem(storageKey, name)
      }
    },
    [storageKey]
  )

  /**
   * バンドを確保
   * @param defaultBandName - デフォルトバンド名
   * @returns バンドを確保成功かどうか
   */
  const ensureBand = useCallback(
    async (defaultBandName?: string) => {
      /** バンドIDがある場合 */
      if (bandId) {
        /** バンドIDを返す */
        return bandId
      }
      /** ユーザーIDがない場合 */
      if (!userId) {
        /** nullを返す */
        return null
      }

      const metaName = session?.user?.bandName?.trim() || ''
      const metaGenre = session?.user?.genre?.trim() || ''
      const resolvedName =
        (defaultBandName && defaultBandName.trim()) ||
        metaName ||
        (bandName && bandName.trim()) ||
        'My Band'
      /** バンド情報を取得 */
      try {
        /** バンド情報を取得 */
        const existing = await bandService.getBandByUserId(userId)
        /** バンド情報がある場合 */
        if (existing) {
          applyBand(existing)
          return existing.id
        }

        /** バンドを作成 */
        const created = await bandService.create(
          userId,
          resolvedName,
          undefined,
          metaGenre || undefined
        )
        /** バンド情報を適用 */
        applyBand(created)
        return created.id
      } catch (err) {
        /** エラーを設定 */
        const nextError = err instanceof Error ? err : new Error('バンド作成に失敗しました')
        logger.error('バンド確保エラー:', nextError)
        setError(nextError)
        return null
      }
    },
    [bandId, userId, applyBand, session?.user?.bandName, session?.user?.genre, bandName]
  )
  /**
   * バンドコンテキストの値を返す
   * @returns バンドコンテキストの値
   */
  const value = useMemo(
    () => ({
      bandId,
      bandName,
      logoUrl,
      loading,
      error,
      setBandName: updateBandName,
      setLogoUrl,
      setBandId,
      refetch,
      ensureBand,
    }),
    [bandId, bandName, logoUrl, loading, error, updateBandName, refetch, ensureBand]
  )

  return <BandContext.Provider value={value}>{children}</BandContext.Provider>
}
