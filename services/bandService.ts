import { supabase } from '@/utils/supabaseClient'
import { Band } from '@/types'
import { logger } from '@/utils/logger'

/**
 * バンドに関するデータアクセスサービス
 */
export const bandService = {
  /**
   * バンド情報を取得
   * @param userId - ユーザーID
   * @returns バンド情報（存在しない場合はnull）
   */
  async getBandByUserId(userId: string): Promise<Band | null> {
    try {
      const { data, error } = await supabase
        .from('bands')
        .select('id, name, logo_url, user_id, created_at, genre')
        .eq('user_id', userId)
        .maybeSingle()

      if (error) {
        logger.error('バンド情報取得エラー:', error)
        if (error.code === 'PGRST116') {
          return null
        }
        throw new Error(`バンド情報取得に失敗しました: ${error.message} (code: ${error.code})`)
      }

      return data || null
    } catch (error) {
      logger.error('バンド情報取得エラー:', error)
      throw error
    }
  },

  /**
   * バンドを作成
   * @param userId - ユーザーID
   * @param name - バンド名
   * @param logoUrl - ロゴURL（オプション）
   * @param genre - バンドジャンル（オプション）
   * @returns 作成されたバンド
   */
  async create(userId: string, name: string, logoUrl?: string, genre?: string): Promise<Band> {
    try {
      const { data, error } = await supabase
        .from('bands')
        .insert([
          {
            user_id: userId,
            name,
            logo_url: logoUrl,
            genre: genre || null,
          },
        ])
        .select('id, name, logo_url, user_id, created_at, genre')
        .single()

      if (error) {
        logger.error('バンド作成エラー:', error)
        throw new Error(`バンド作成に失敗しました: ${error.message}`)
      }

      if (!data) {
        throw new Error('バンド作成に失敗しました: データが返されませんでした')
      }

      return data
    } catch (error) {
      logger.error('バンド作成エラー:', error)
      throw error
    }
  },

  /**
   * バンド情報を更新
   * @param bandId - バンドID
   * @param updates - 更新する情報
   */
  async update(
    bandId: string,
    updates: { name?: string; logo_url?: string | null; genre?: string }
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('bands')
        .update(updates)
        .eq('id', bandId)

      if (error) {
        logger.error('バンド更新エラー:', error)
        throw new Error(`バンド更新に失敗しました: ${error.message}`)
      }
    } catch (error) {
      logger.error('バンド更新エラー:', error)
      throw error
    }
  },
}

