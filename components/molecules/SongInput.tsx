import React, { useState } from 'react'
import { Input } from '@/components/atoms/Input'
import { Button } from '@/components/atoms/Button'
import { FiPlus } from 'react-icons/fi'
import { useLocale } from '@/contexts/LocaleContext'

/** Props for SongInput Component */
interface SongInputProps {
  onAddSong: (song: string) => void | Promise<void>
}

/**
 * SongInput Component
 * @param onAddSong - 曲を追加
 * @returns SongInput Component
 */
export const SongInput: React.FC<SongInputProps> = ({ onAddSong }) => {
  const [song, setSong] = useState('')
  const { t } = useLocale()
  /** 曲を追加 */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (song.trim()) {
      void onAddSong(song.trim())
      setSong('')
    }
  }
  /** Render */
  return (
    <form onSubmit={handleSubmit} className="songInput">
      <Input value={song} onChange={(e) => setSong(e.target.value)} placeholder={t('home.songPlaceholder')} required={true}/>
      <Button className='submitButton' type="submit" text={t('home.addSong')} icon={<FiPlus />} />
    </form>
  )
}
