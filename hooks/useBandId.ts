import { useEffect, useState } from 'react'
import { useBand } from '@/contexts/BandContext'

/** Props for UseBandIdOptions Component */
interface UseBandIdOptions {
  createIfNotExists?: boolean //バンドが存在しない場合に自動的に作成するかどうか
  defaultBandName?: string //作成時に使用するデフォルトのバンド名
}

/** Props for UseBandIdReturn Component */
interface UseBandIdReturn {
  bandId: string | null //バンドID
  loading: boolean //ローディング中かどうか
  error: Error | null //エラー
  refetch: () => Promise<void> //再取得
}

/**
 * BandContext 経由でバンドIDを取得する（重複 fetch なし）
 * @param options - オプション
 * @returns バンドID
 */
export const useBandId = (options: UseBandIdOptions = {}): UseBandIdReturn => {
  const { createIfNotExists = false, defaultBandName } = options
  /** バンドIDの取得 */
  const { bandId, loading, error, refetch, ensureBand } = useBand()
  /** バンドIDの取得中かどうか */
  const [ensuring, setEnsuring] = useState(false)
  /** バンドIDの取得 */
  useEffect(() => {
    if (!createIfNotExists || bandId || loading || ensuring) {
      return
    }
    /** バンドIDの取得中かどうか */
    let cancelled = false
    /** バンドIDの取得中かどうか */
    setEnsuring(true)
    /** バンドIDの取得 */
    void ensureBand(defaultBandName).finally(() => {
      if (!cancelled) {
        setEnsuring(false)
      }
    })
    /** バンドIDの取得中かどうか */
    return () => {
      cancelled = true
    }
  }, [createIfNotExists, bandId, loading, ensuring, ensureBand, defaultBandName])

  /** バンドIDの取得 */
  return { bandId, loading: loading || ensuring, error, refetch }
}
