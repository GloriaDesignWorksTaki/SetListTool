import React, { useState } from 'react'
import { Input } from '@/components/atoms/Input'
import { Button } from '@/components/atoms/Button'
import { FiPlus } from 'react-icons/fi'
import { useLocale } from '@/contexts/LocaleContext'

/** Props for SongInput Component */
interface SongInputProps {
  onAddSong: (song: string) => boolean | Promise<boolean>
}

/**
 * SongInput Component
 * @param onAddSong - 曲を追加
 * @returns SongInput Component
 */
export const SongInput: React.FC<SongInputProps> = ({ onAddSong }) => {
  const [song, setSong] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { t } = useLocale()
  /** 曲を追加 */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const title = song.trim()
    if (!title || submitting) return
    setSubmitting(true)
    try {
      const ok = await onAddSong(title)
      if (ok) setSong('')
    } finally {
      setSubmitting(false)
    }
  }
  /** Render */
  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="songInput">
      <Input value={song} onChange={(e) => setSong(e.target.value)} placeholder={t('home.songPlaceholder')} required disabled={submitting} />
      <Button className="submitButton" type="submit" text={t('home.addSong')} icon={<FiPlus />} disabled={submitting} />
    </form>
  )
}
