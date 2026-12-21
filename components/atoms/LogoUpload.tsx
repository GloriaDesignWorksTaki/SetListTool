'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/atoms/Button'
import { FaTrashAlt } from 'react-icons/fa'
import { useLocale } from '@/contexts/LocaleContext'

interface LogoUploadProps {
  onLogoUpload: (logoUrl: string) => void
  currentLogo?: string
}

export const LogoUpload: React.FC<LogoUploadProps> = ({ onLogoUpload, currentLogo }) => {
  const { t } = useLocale()
  const [isDragging, setIsDragging] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (currentLogo && currentLogo.trim() !== '') {
      setPreviewUrl(currentLogo)
    } else {
      setPreviewUrl(null)
    }
  }, [currentLogo])

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const maxSize = 500 * 1024
      if (file.size > maxSize) {
        alert(t('logo.tooLarge'))
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setPreviewUrl(result)
        onLogoUpload(result)
      }
      reader.readAsDataURL(file)
    } else {
      alert(t('logo.notImage'))
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleRemoveLogo = () => {
    setPreviewUrl(null)
    onLogoUpload('')
  }

  return (
    <div className="logoUpload">
      <h3>{t('logo.title')}</h3>
      <div className="desc">
        <p>{t('logo.hint1')}</p>
        <p>{t('logo.hint2')}</p>
      </div>
      <div
        className={`logoUploadArea ${isDragging ? 'dragging' : ''} ${previewUrl ? 'hasLogo' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        {previewUrl ? (
          <div className="logoPreview">
            <img src={previewUrl} alt={t('logo.title')} />
          </div>
        ) : (
          <div className="logoUploadPlaceholder">
            <p>{t('logo.placeholder')}</p>
            <p className="uploadHint">{t('logo.formats')}</p>
          </div>
        )}
      </div>
      {previewUrl && (
        <Button
          className="removeLogoButton submitButton secondary"
          onClick={handleRemoveLogo}
          text={t('logo.remove')}
          icon={<FaTrashAlt />}
        />
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
      />
    </div>
  )
}
