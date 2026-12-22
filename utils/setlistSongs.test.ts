import { describe, expect, it } from 'vitest'
import {
  attachSongIds,
  removeSongFromSetlistItems,
  syncSongTitleById,
} from '@/utils/setlistSongs'
import type { SetlistItem, Song } from '@/types'

const songs: Song[] = [
  { id: 's1', title: 'Alpha', band_id: 'b1' },
  { id: 's2', title: 'Beta', band_id: 'b1' },
]

describe('setlistSongs', () => {
  it('attaches songId when the title is unique', () => {
    const items: SetlistItem[] = [{ id: 'i1', type: 'song', content: 'Alpha', order: 1 }]
    expect(attachSongIds(items, songs)[0].songId).toBe('s1')
  })

  it('updates only the matching songId', () => {
    const items: SetlistItem[] = [
      { id: 'i1', type: 'song', content: 'Alpha', order: 1, songId: 's1' },
      { id: 'i2', type: 'song', content: 'Alpha', order: 2, songId: 's2' },
    ]
    const next = syncSongTitleById(items, 's1', 'Gamma')
    expect(next[0].content).toBe('Gamma')
    expect(next[1].content).toBe('Alpha')
  })

  it('removes setlist songs by songId', () => {
    const items: SetlistItem[] = [
      { id: 'i1', type: 'song', content: 'Alpha', order: 1, songId: 's1' },
      { id: 'i2', type: 'song', content: 'Beta', order: 2, songId: 's2' },
    ]
    const next = removeSongFromSetlistItems(items, 's1', 'Alpha', [songs[1]])
    expect(next).toHaveLength(1)
    expect(next[0].songId).toBe('s2')
  })
})
