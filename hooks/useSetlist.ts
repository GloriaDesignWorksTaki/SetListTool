import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { DragEndEvent } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { SetlistItem, Song } from '@/types'
import { logger } from '@/utils/logger'
import { setlistService } from '@/services/setlistService'
import {
  attachSongIds,
  removeSongFromSetlistItems,
  setlistItemsEqual,
  syncSongTitleById,
} from '@/utils/setlistSongs'

/** Props for UseSetlistReturn Component */
interface UseSetlistReturn {
  setlist: SetlistItem[] //セットリスト
  date: string //日付
  venue: string //会場
  eventTitle: string //イベントタイトル
  loading: boolean //ローディング中かどうか
  persistError: boolean //永続化エラー
  loadError: boolean
  clearPersistError: () => void //永続化エラーをクリア
  setDate: (value: string) => void //日付を設定
  setVenue: (value: string) => void //会場を設定
  setEventTitle: (value: string) => void //イベントタイトルを設定
  addSongToSetlist: (song: { id: string; title: string }) => void //曲を追加
  addMCToSetlist: (mcContent: string) => void //MCを追加
  removeFromSetlist: (id: string) => void //曲を削除
  handleDragEnd: (event: DragEndEvent) => void //ドラッグアンドドロップイベントを処理
  getRemovedItem: (id: string) => SetlistItem | undefined //削除された曲を取得
  syncSongTitle: (songId: string, newTitle: string) => void //曲のタイトルを同期
  syncSongs: (songs: Song[]) => void //ライブラリの曲とセットリストを同期
  removeSongFromSetlist: (songId: string, title: string, remainingSongs: Song[]) => void //ライブラリ削除をセットリストへ反映
}

/** セットリストのセッションキー */
const sessionKey = (userId: string) => `setlist_v2_${userId}`

/** Props for CachedSetlist Component */
type CachedSetlist = {
  items: SetlistItem[] //セットリスト
  date: string //日付
  venue: string //会場
  eventTitle: string //イベントタイトル
}

/** 空のセットリスト */
const emptyCache = (): CachedSetlist => ({
  items: [],
  date: '',
  venue: '',
  eventTitle: '',
})

/**
 * セットリスト管理
 * @param bandId - バンドID
 * @returns セットリスト
 */
export const useSetlist = (bandId: string | null): UseSetlistReturn => {
  const { data: session } = useSession()
  const userId = session?.user?.id ?? null
  const [setlist, setSetlist] = useState<SetlistItem[]>([])
  const [date, setDateState] = useState('')
  const [venue, setVenueState] = useState('')
  const [eventTitle, setEventTitleState] = useState('')
  const [loading, setLoading] = useState(true)
  const [persistError, setPersistError] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stateRef = useRef({ setlist, date, venue, eventTitle })
  const dirtyRef = useRef(false)
  const pendingRef = useRef<CachedSetlist | null>(null)
  const loadSeqRef = useRef(0)
  const bandIdRef = useRef(bandId)
  const userIdRef = useRef(userId)

  /** セットリストの状態を更新 */
  useEffect(() => {
    stateRef.current = { setlist, date, venue, eventTitle }
  }, [setlist, date, venue, eventTitle])

  /** バンドIDの状態を更新 */
  useEffect(() => {
    bandIdRef.current = bandId
  }, [bandId])

  /** ユーザーIDの状態を更新 */
  useEffect(() => {
    userIdRef.current = userId
  }, [userId])

  /** セットリストをセッションストレージに保存 */
  const saveToSession = useCallback(
    (payload: CachedSetlist) => {
      if (!userId || typeof window === 'undefined') return
      try {
        sessionStorage.setItem(sessionKey(userId), JSON.stringify(payload))
      } catch (error) {
        logger.error('セットリスト session 保存エラー:', error)
      }
    },
    [userId]
  )

  /** セットリストをデータベースに保存 */
  const writeDb = useCallback(
    async (payload: CachedSetlist, targetBandId: string, targetUserId: string) => {
      const ok = await setlistService.upsert(targetBandId, targetUserId, {
        items: payload.items,
        eventDate: payload.date,
        venue: payload.venue,
        eventTitle: payload.eventTitle,
      })
      if (!ok) {
        setPersistError(true)
        throw new Error('setlist persist failed')
      }
    },
    []
  )

  /** 永続化エラーをクリア */
  const clearPersistError = useCallback(() => {
    setPersistError(false)
  }, [])

  /** 保留中のデータベース書き込みを即時実行 */
  const flushPending = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
    /** 保留中のペイロード */
    const payload = pendingRef.current
    if (!payload) return
    /** バンドID */
    const targetBandId = bandIdRef.current
    const targetUserId = userIdRef.current
    pendingRef.current = null

    if (!targetBandId || !targetUserId) return

    void writeDb(payload, targetBandId, targetUserId)
      .then(() => {
        // flush 後に新しい dirty が無ければクリア
        if (!pendingRef.current) {
          dirtyRef.current = false
        }
      })
      .catch((error) => {
        logger.error('セットリスト DB 保存エラー:', error)
        // 失敗時は再度保存できるように dirty / pending を戻す
        dirtyRef.current = true
        if (!pendingRef.current) {
          pendingRef.current = payload
        }
      })
  }, [writeDb])

  const persist = useCallback(
    (payload: CachedSetlist) => {
      dirtyRef.current = true
      pendingRef.current = payload
      saveToSession(payload)

      if (!bandId || !userId) return

      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
      }

      // 連続操作時の書き込みをまとめる
      saveTimerRef.current = setTimeout(() => {
        saveTimerRef.current = null
        const latest = pendingRef.current
        if (!latest || !bandId || !userId) return

        pendingRef.current = null
        void writeDb(latest, bandId, userId)
          .then(() => {
            if (!pendingRef.current) {
              dirtyRef.current = false
            }
          })
          .catch((error) => {
            logger.error('セットリスト DB 保存エラー:', error)
            dirtyRef.current = true
            if (!pendingRef.current) {
              pendingRef.current = latest
            }
          })
      }, 400)
    },
    [bandId, userId, saveToSession, writeDb]
  )

  const applyCache = useCallback((next: CachedSetlist) => {
    setSetlist(next.items)
    setDateState(next.date)
    setVenueState(next.venue)
    setEventTitleState(next.eventTitle)
  }, [])

  const load = useCallback(async () => {
    /** 古いレスポンスを破棄 */
    const seq = ++loadSeqRef.current
    setLoading(true)
    setLoadError(false)

    if (!userId) {
      dirtyRef.current = false
      pendingRef.current = null
      applyCache(emptyCache())
      setLoading(false)
      return
    }

    let cached: CachedSetlist | null = null
    try {
      const raw = sessionStorage.getItem(sessionKey(userId))
      if (raw) {
        cached = JSON.parse(raw) as CachedSetlist
        // まず session から復元（即応性）— dirty にはしない
        applyCache({
          items: Array.isArray(cached.items) ? cached.items : [],
          date: cached.date || '',
          venue: cached.venue || '',
          eventTitle: cached.eventTitle || '',
        })
      }
    } catch (error) {
      logger.error('セットリスト session 復元エラー:', error)
    }

    if (bandId) {
      const result = await setlistService.fetchByBandId(bandId)
      if (seq !== loadSeqRef.current) return

      // 取得失敗時は空データ扱いせず、session を DB へ上書きしない
      if (!result.ok) {
        setLoadError(true)
        setLoading(false)
        return
      }

      if (dirtyRef.current) {
        // 取得中にユーザーが編集した → ローカル優先で DB へ flush
        flushPending()
      } else if (result.record) {
        // DB があれば上書き（編集中・stale は除く）
        const next: CachedSetlist = {
          items: result.record.items || [],
          date: result.record.event_date || '',
          venue: result.record.venue || '',
          eventTitle: result.record.event_title || '',
        }
        applyCache(next)
        saveToSession(next)
      } else if (!cached) {
        applyCache(emptyCache())
      } else {
        const fromCache: CachedSetlist = {
          items: Array.isArray(cached.items) ? cached.items : [],
          date: cached.date || '',
          venue: cached.venue || '',
          eventTitle: cached.eventTitle || '',
        }
        if (
          fromCache.items.length > 0 ||
          fromCache.date ||
          fromCache.venue ||
          fromCache.eventTitle
        ) {
          // DB 空 + session にデータ → 初回同期として書き込み
          dirtyRef.current = true
          pendingRef.current = fromCache
          flushPending()
        }
      }
    }

    if (seq === loadSeqRef.current) {
      setLoading(false)
    }
  }, [bandId, userId, saveToSession, applyCache, flushPending])

  useEffect(() => {
    void load()
    return () => {
      // 進行中 load を無効化
      loadSeqRef.current += 1
      // 保留 save を必ず書く（band 切替・unmount で消えないように）
      flushPending()
    }
  }, [load, flushPending])

  // bandId が後から付いたとき、session だけにある編集を DB へ
  useEffect(() => {
    if (!bandId || !userId) return
    if (dirtyRef.current && pendingRef.current) {
      flushPending()
    }
  }, [bandId, userId, flushPending])

  const recalculateOrder = useCallback((items: SetlistItem[]): SetlistItem[] => {
    let songCount = 0
    return items.map((item) => {
      if (item.type === 'song') {
        songCount++
        return { ...item, order: songCount }
      }
      return item
    })
  }, [])

  const commitSetlist = useCallback(
    (items: SetlistItem[]) => {
      setSetlist(items)
      persist({
        items,
        date: stateRef.current.date,
        venue: stateRef.current.venue,
        eventTitle: stateRef.current.eventTitle,
      })
    },
    [persist]
  )

  const addSongToSetlist = useCallback(
    (songToAdd: { id: string; title: string }) => {
      const prev = stateRef.current.setlist
      const ordered = recalculateOrder([
        ...prev,
        {
          id: `song_${crypto.randomUUID()}`,
          type: 'song' as const,
          content: songToAdd.title,
          songId: songToAdd.id,
          order: prev.filter((item) => item.type === 'song').length + 1,
        },
      ])
      commitSetlist(ordered)
    },
    [recalculateOrder, commitSetlist]
  )

  const addMCToSetlist = useCallback(
    (mcContent: string) => {
      if (!mcContent.trim()) return
      commitSetlist([
        ...stateRef.current.setlist,
        {
          id: `mc_${crypto.randomUUID()}`,
          type: 'mc' as const,
          content: mcContent.trim(),
          order: 0,
        },
      ])
    },
    [commitSetlist]
  )

  const removeFromSetlist = useCallback(
    (id: string) => {
      commitSetlist(recalculateOrder(stateRef.current.setlist.filter((item) => item.id !== id)))
    },
    [recalculateOrder, commitSetlist]
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (over && active.id !== over.id) {
        const prev = stateRef.current.setlist
        const oldIndex = prev.findIndex((item) => item.id === active.id)
        const newIndex = prev.findIndex((item) => item.id === over.id)
        commitSetlist(recalculateOrder(arrayMove(prev, oldIndex, newIndex)))
      }
    },
    [recalculateOrder, commitSetlist]
  )

  const getRemovedItem = useCallback(
    (id: string) => setlist.find((item) => item.id === id),
    [setlist]
  )

  const syncSongTitle = useCallback(
    (songId: string, newTitle: string) => {
      commitSetlist(syncSongTitleById(stateRef.current.setlist, songId, newTitle))
    },
    [commitSetlist]
  )

  const syncSongs = useCallback(
    (songs: Song[]) => {
      const next = attachSongIds(stateRef.current.setlist, songs)
      if (setlistItemsEqual(stateRef.current.setlist, next)) return
      commitSetlist(next)
    },
    [commitSetlist]
  )

  const removeSongFromSetlist = useCallback(
    (songId: string, title: string, remainingSongs: Song[]) => {
      const next = recalculateOrder(
        removeSongFromSetlistItems(stateRef.current.setlist, songId, title, remainingSongs)
      )
      if (setlistItemsEqual(stateRef.current.setlist, next)) return
      commitSetlist(next)
    },
    [recalculateOrder, commitSetlist]
  )

  const setDate = useCallback(
    (value: string) => {
      setDateState(value)
      persist({
        items: stateRef.current.setlist,
        date: value,
        venue: stateRef.current.venue,
        eventTitle: stateRef.current.eventTitle,
      })
    },
    [persist]
  )

  const setVenue = useCallback(
    (value: string) => {
      setVenueState(value)
      persist({
        items: stateRef.current.setlist,
        date: stateRef.current.date,
        venue: value,
        eventTitle: stateRef.current.eventTitle,
      })
    },
    [persist]
  )

  const setEventTitle = useCallback(
    (value: string) => {
      setEventTitleState(value)
      persist({
        items: stateRef.current.setlist,
        date: stateRef.current.date,
        venue: stateRef.current.venue,
        eventTitle: value,
      })
    },
    [persist]
  )

  return {
    setlist,
    date,
    venue,
    eventTitle,
    loading,
    persistError,
    loadError,
    clearPersistError,
    setDate,
    setVenue,
    setEventTitle,
    addSongToSetlist,
    addMCToSetlist,
    removeFromSetlist,
    handleDragEnd,
    getRemovedItem,
    syncSongTitle,
    syncSongs,
    removeSongFromSetlist,
  }
}
