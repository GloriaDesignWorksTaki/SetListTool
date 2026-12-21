import React, { useState } from 'react'
import { Input } from '@/components/atoms/Input'
import { Button } from '@/components/atoms/Button'
import { FiPlus } from 'react-icons/fi'
import { useLocale } from '@/contexts/LocaleContext'

interface SongInputProps {
  onAddSong: (song: string) => void | Promise<void>
}

export const SongInput: React.FC<SongInputProps> = ({ onAddSong }) => {
  const [song, setSong] = useState('')
  const { t } = useLocale()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (song.trim()) {
      void onAddSong(song.trim())
      setSong('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="songInput">
      <Input
        value={song}
        onChange={(e) => setSong(e.target.value)}
        placeholder={t('home.songPlaceholder')}
        required={true}
      />
      <Button className='submitButton' type="submit" text={t('home.addSong')} icon={<FiPlus />} />
    </form>
  )
}
