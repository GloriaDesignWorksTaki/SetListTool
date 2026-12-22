import { describe, expect, it } from 'vitest'
import { parseSetlistItems } from '@/utils/setlistValidation'

describe('parseSetlistItems', () => {
  it('accepts song items with an optional songId', () => {
    const items = parseSetlistItems([
      { id: 'song_1', type: 'song', content: 'Song A', order: 1, songId: 'abc' },
      { id: 'mc_1', type: 'mc', content: 'Talk', order: 0 },
    ])
    expect(items).toHaveLength(2)
  })

  it('rejects items with an invalid songId', () => {
    expect(
      parseSetlistItems([{ id: 'song_1', type: 'song', content: 'Song A', order: 1, songId: '' }])
    ).toBeNull()
  })
})
