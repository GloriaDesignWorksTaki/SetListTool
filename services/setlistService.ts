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

/**
 * セットリスト永続化サービス（API Route経由）
 * NextAuth セッションで認可し、Service Role で DB 書き込みする
 */
export const setlistService = {
  async fetchByBandId(bandId: string): Promise<SetlistRecord | null> {
    try {
      const response = await fetch(`/api/setlist?bandId=${encodeURIComponent(bandId)}`)
      const data = (await response.json().catch(() => ({}))) as {
        setlist?: SetlistRecord | null
        error?: string
        code?: string
      }

      // テーブル未作成時はローカル保存のみ（コンソールは汚さない）
      if (data.code === 'missing_table') {
        return null
      }

      if (!response.ok) {
        logger.error('セットリスト取得失敗:', data)
        return null
      }

      const record = data.setlist
      if (!record) return null

      return {
        ...record,
        items: Array.isArray(record.items) ? record.items : [],
      }
    } catch (error) {
      logger.error('セットリスト取得エラー:', error)
      return null
    }
  },

  async upsert(bandId: string, userId: string, payload: SetlistPayload): Promise<boolean> {
    // userId は API 側でも session から検証する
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

      const data = (await response.json().catch(() => ({}))) as {
        error?: string
        code?: string
      }

      // テーブル未作成時はローカル保存のみ（エラー扱いにしない）
      if (data.code === 'missing_table') {
        return true
      }

      if (!response.ok) {
        logger.error('セットリスト保存失敗:', {
          status: response.status,
          error: data.error || 'unknown',
          code: data.code,
        })
        return false
      }

      return true
    } catch (error) {
      logger.error('セットリスト保存エラー:', error)
      return false
    }
  },
}
