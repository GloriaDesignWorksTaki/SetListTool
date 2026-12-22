import type { SetlistItem, Song } from '@/types'

/**
 * セットリストの曲にライブラリの曲IDを付ける
 * 既存データは曲名が一意なときだけ紐付ける
 */
export const attachSongIds = (items: SetlistItem[], songs: Song[]): SetlistItem[] => {
  const songsById = new Map(songs.map((song) => [song.id, song]))
  const songsByTitle = new Map<string, Song[]>()
  for (const song of songs) {
    const matches = songsByTitle.get(song.title) ?? []
    matches.push(song)
    songsByTitle.set(song.title, matches)
  }

  return items.map((item) => {
    if (item.type !== 'song') return item
    if (item.songId) {
      const song = songsById.get(item.songId)
      return song ? { ...item, content: song.title } : item
    }
    const matches = songsByTitle.get(item.content) ?? []
    if (matches.length === 1) {
      return { ...item, songId: matches[0].id }
    }
    return item
  })
}

/**
 * 曲IDでセットリスト上の曲名を同期する
 */
export const syncSongTitleById = (
  items: SetlistItem[],
  songId: string,
  newTitle: string
): SetlistItem[] =>
  items.map((item) =>
    item.type === 'song' && item.songId === songId
      ? { ...item, content: newTitle }
      : item
  )

/**
 * ライブラリから消した曲をセットリストから外す
 * songId がない古い項目は、同じ曲名の曲が他に残っていないときだけ外す
 */
export const removeSongFromSetlistItems = (
  items: SetlistItem[],
  songId: string,
  title: string,
  remainingSongs: Song[]
): SetlistItem[] => {
  const titleStillExists = remainingSongs.some((song) => song.title === title)
  return items.filter((item) => {
    if (item.type !== 'song') return true
    if (item.songId) return item.songId !== songId
    if (!titleStillExists && item.content === title) return false
    return true
  })
}

export const setlistItemsEqual = (left: SetlistItem[], right: SetlistItem[]): boolean => {
  if (left.length !== right.length) return false
  return left.every((item, index) => {
    const other = right[index]
    return (
      item.id === other.id &&
      item.type === other.type &&
      item.content === other.content &&
      item.order === other.order &&
      item.songId === other.songId
    )
  })
}
