import type { SetlistItem } from '@/types'

const MAX_ITEMS = 200 // 最大アイテム数
const MAX_CONTENT_LENGTH = 200 // 最大コンテンツ長
const MAX_FIELD_LENGTH = 200 // 最大フィールド長

/**
 * セットリストアイテムかどうかをチェック
 * @param value - 値
 * @returns セットリストアイテムかどうか
 */
export const isSetlistItem = (value: unknown): value is SetlistItem => {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    item.id.length <= 80 &&
    (item.type === 'song' || item.type === 'mc') &&
    typeof item.content === 'string' &&
    item.content.length <= MAX_CONTENT_LENGTH &&
    typeof item.order === 'number' &&
    Number.isFinite(item.order) &&
    (item.songId === undefined ||
      (typeof item.songId === 'string' && item.songId.length > 0 && item.songId.length <= 80))
  )
}
/**
 * セットリストアイテムをパース
 * @param value - 値
 * @returns セットリストアイテム
 */
export const parseSetlistItems = (value: unknown): SetlistItem[] | null => {
  if (!Array.isArray(value) || value.length > MAX_ITEMS) return null
  if (!value.every(isSetlistItem)) return null
  return value
}

/**
 * オプションテキストをパース
 * @param value - 値
 * @returns オプションテキスト
 */
export const parseOptionalText = (value: unknown): string | null => {
  if (value == null) return null
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (trimmed.length > MAX_FIELD_LENGTH) return null
  return trimmed
}
