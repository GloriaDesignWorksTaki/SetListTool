import { useState, useEffect, useCallback } from 'react'
import { songService } from '@/services/songService'
import { Song } from '@/types'
import { logger } from '@/utils/logger'

/** AddSongResult type */
export type AddSongResult = 'added' | 'duplicate' | 'no_band' | 'error'

/** UseSongsReturn type */
interface UseSongsReturn {
  songs: Song[] // 曲
  loading: boolean // ローディング中
  loadError: boolean
  addSong: (title: string) => Promise<AddSongResult> // 曲を追加
  updateSong: (id: string, title: string) => Promise<boolean> // 曲を更新
  deleteSong: (id: string) => Promise<boolean> // 曲を削除
  refreshSongs: () => Promise<void> // 曲を更新
}

/**
 * 曲の管理を行うカスタムフック
 * @param bandId - バンドID
 * @returns UseSongsReturn
 */
export const useSongs = (bandId: string | null): UseSongsReturn => {
  const [songs, setSongs] = useState<Song[]>([]) // 曲
  const [loading, setLoading] = useState(true) // ローディング中
  const [loadError, setLoadError] = useState(false)

  /**
   * 曲をデータベースから読み込む
   * @returns 曲をデータベースから読み込む成功かどうか
   */
  const loadSongsFromDB = useCallback(async () => {
    try {
      setLoading(true)
      setLoadError(false)
      /** バンドIDがない場合 */
      if (!bandId) {
        setSongs([])
        setLoading(false)
        return
      }
      /** 曲をデータベースから読み込む */
      const dbSongs = await songService.fetchAll(bandId)
      /** 曲を設定 */
      setSongs(dbSongs || [])
      setLoading(false)
    } catch (error) {
      /** エラーをログ */
      logger.error('曲の読み込みエラー:', error)
      setLoadError(true)
      setLoading(false)
    }
  }, [bandId])

  /**
   * 曲を追加
   * @param title - 曲名
   * @returns 曲を追加成功かどうか
   */
  const addSong = useCallback(
    async (title: string): Promise<AddSongResult> => {
      /** バンドIDがない場合 */
      if (!bandId) {
        logger.error('バンドIDが見つかりません。先にバンド名を設定してください。')
        return 'no_band'
      }
      /** 曲が重複している場合 */
      if (songs.some((song) => song.title === title)) {
        return 'duplicate'
      }
      try {
        /** 曲を作成 */
        const created = await songService.create(title, bandId)
        setSongs((prev) => [...prev, created])
        return 'added'
      } catch (error) {
        logger.error('曲の保存エラー:', error)
        return 'error'
      }
    },
    [songs, bandId]
  )

  /**
   * 曲を更新
   * @param id - 曲ID
   * @param title - 曲名
   * @returns 曲を更新成功かどうか
   */
  const updateSong = useCallback(
    async (id: string, title: string): Promise<boolean> => {
      /** バンドIDがない場合 */
      if (!bandId) {
        logger.error('バンドIDが見つかりません')
        return false
      }
      /** 曲名をトリム */
      const trimmed = title.trim()
      /** 曲名がない場合 */
      if (!trimmed) return false
      /** 曲が重複している場合 */
      if (songs.some((song) => song.id !== id && song.title === trimmed)) {
        return false
      }
      /** 曲を更新 */
      const previous = songs.find((song) => song.id === id)
      /** 曲を更新 */
      setSongs((prev) =>
        prev.map((song) => (song.id === id ? { ...song, title: trimmed } : song))
      )

      /** 曲を更新 */
      try {
        await songService.update(id, bandId, trimmed)
        return true
      } catch (error) {
        logger.error('曲の更新エラー:', error)
        if (previous) {
          setSongs((prev) =>
            prev.map((song) => (song.id === id ? previous : song))
          )
        }
        return false
      }
    },
    [bandId, songs]
  )

  /**
   * 曲を削除
   * @param id - 曲ID
   * @returns 曲を削除成功かどうか
   */
  const deleteSong = useCallback(
    async (id: string): Promise<boolean> => {
      /** バンドIDがない場合 */
      if (!bandId) {
        logger.error('バンドIDが見つかりません')
        return false
      }
      const previous = songs
      setSongs((prev) => prev.filter((song) => song.id !== id))
      try {
        await songService.delete(id, bandId)
        return true
      } catch (error) {
        logger.error('曲の削除エラー:', error)
        setSongs(previous)
        return false
      }
    },
    [bandId, songs]
  )

  useEffect(() => {
    void loadSongsFromDB()
  }, [loadSongsFromDB])

  return {
    songs,
    loading,
    loadError,
    addSong,
    updateSong,
    deleteSong,
    refreshSongs: loadSongsFromDB,
  }
}
