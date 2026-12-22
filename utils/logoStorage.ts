import { supabase } from '@/utils/supabaseClient'

export const LOGO_BUCKET = 'band-logos' // ロゴバケット
const MAX_LOGO_BYTES = 500 * 1024 // 最大ロゴサイズ

/**
 * ファイルの拡張子を取得
 * @param file - ファイル
 * @returns 拡張子
 */
const extensionFor = (file: File): string => {
  if (file.type === 'image/png') return 'png'
  if (file.type === 'image/jpeg') return 'jpg'
  if (file.type === 'image/webp') return 'webp'
  if (file.type === 'image/svg+xml') return 'svg'
  if (file.type === 'image/gif') return 'gif'
  return 'png'
}

/**
 * ストレージのロゴURLかどうかをチェック
 * @param url - URL
 * @returns ストレージのロゴURLかどうか
 */
export const isStorageLogoUrl = (url: string): boolean =>
  url.includes(`/storage/v1/object/public/${LOGO_BUCKET}/`)

/**
 * バンドロゴをアップロード
 * @param userId - ユーザーID
 * @param file - ファイル
 * @returns バンドロゴのURL
 */
export const uploadBandLogo = async (userId: string, file: File): Promise<string> => {
  /** ファイルが画像でない場合 */
  if (!file.type.startsWith('image/')) {
    throw new Error('not_image')
  }
  /** ファイルが最大サイズを超えている場合 */
  if (file.size > MAX_LOGO_BYTES) {
    throw new Error('too_large')
  }
  /** パスを取得 */
  const path = `${userId}/logo.${extensionFor(file)}`
  /** ロゴをアップロード */
  const { error } = await supabase.storage.from(LOGO_BUCKET).upload(path, file, {
    upsert: true,
    contentType: file.type,
    cacheControl: '3600',
  })
  /** エラーがある場合 */
  if (error) {
    throw new Error(error.message)
  }
  /** パブリックURLを取得 */
  const { data } = supabase.storage.from(LOGO_BUCKET).getPublicUrl(path)
  return `${data.publicUrl}?t=${Date.now()}`
}

/**
 * バンドロゴを削除
 * @param userId - ユーザーID
 * @returns バンドロゴの削除結果
 */
export const removeBandLogo = async (userId: string): Promise<void> => {
  /** ロゴをリスト */
  const { data, error } = await supabase.storage.from(LOGO_BUCKET).list(userId)
  /** エラーがある場合 */
  if (error) {
    throw new Error(error.message)
  }
  const paths = (data ?? []).map((item) => `${userId}/${item.name}`)
  if (paths.length === 0) return
  const { error: removeError } = await supabase.storage.from(LOGO_BUCKET).remove(paths)
  if (removeError) {
    throw new Error(removeError.message)
  }
}
