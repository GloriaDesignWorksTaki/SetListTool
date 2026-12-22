import { SetlistItem } from '@/types'
import { logger } from '@/utils/logger'

export type SetlistRecord = {
  id: string
  band_id: string
  user_id: string
  items: SetlistItem[]
  event_date: string | null
  venue: string | null
  event_title: string | null
  updated_at?: string
}

export type SetlistPayload = {
  items: SetlistItem[]
  eventDate: string
  venue: string
  eventTitle: string
}

export type SetlistFetchResult =
  | { ok: true; record: SetlistRecord | null }
  | { ok: false; error: string }

/**
 * セットリスト永続化サービス（API Route経由）
 * @returns セットリスト永続化サービス
 */
export const setlistService = {
  /**
   * セットリストを取得
   * @param bandId - バンドID
   * @returns セットリスト取得結果
   */
  async fetchByBandId(bandId: string): Promise<SetlistFetchResult> {
    /** セットリストを取得 */
    try {
      const response = await fetch(`/api/setlist?bandId=${encodeURIComponent(bandId)}`)
      const data = (await response.json().catch(() => ({}))) as {
        setlist?: SetlistRecord | null
        error?: string
        code?: string
      }

      if (!response.ok) {
        logger.error('セットリスト取得失敗:', data)
        return { ok: false, error: data.error || 'fetch failed' }
      }

      const record = data.setlist
      if (!record) return { ok: true, record: null }

      return {
        ok: true,
        record: {
          ...record,
          items: Array.isArray(record.items) ? record.items : [],
        },
      }
    } catch (error) {
      logger.error('セットリスト取得エラー:', error)
      return { ok: false, error: error instanceof Error ? error.message : 'fetch failed' }
    }
  },

  /**
   * セットリストを保存
   * @param bandId - バンドID
   * @param userId - ユーザーID
   * @param payload - セットリストペイロード
   * @returns セットリスト保存結果
   */
  async upsert(bandId: string, userId: string, payload: SetlistPayload): Promise<boolean> {
    /** セットリストを保存 */
    try {
      const response = await fetch('/api/setlist', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bandId,
          userId,
          items: payload.items,
          eventDate: payload.eventDate,
          venue: payload.venue,
          eventTitle: payload.eventTitle,
        }),
      })
      /** セットリストを保存 */
      const data = (await response.json().catch(() => ({}))) as {
        error?: string
        code?: string
      }
      /** セットリストを保存失敗 */
      if (!response.ok) {
        logger.error('セットリスト保存失敗:', {
          status: response.status,
          error: data.error || 'unknown',
          code: data.code,
        })
        return false
      }
      /** セットリストを保存成功 */
      return true
    } catch (error) {
      logger.error('セットリスト保存エラー:', error)
      return false
    }
  },
}
