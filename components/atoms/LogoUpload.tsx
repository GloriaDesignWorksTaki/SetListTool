import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/atoms/Button'
import { FaTrashAlt } from 'react-icons/fa'
import { useLocale } from '@/contexts/LocaleContext'

/** Props for LogoUpload Component */
interface LogoUploadProps {
  onLogoSelect: (file: File) => void | Promise<void> //ロゴアップロード処理
  onLogoRemove: () => void | Promise<void>
  currentLogo?: string //現在のロゴ
}

/** LogoUpload Component */
export const LogoUpload: React.FC<LogoUploadProps> = ({ onLogoSelect, onLogoRemove, currentLogo }) => {
  const { t } = useLocale()
  const [isDragging, setIsDragging] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  /** 現在のロゴが変更された時の処理 */
  useEffect(() => {
    if (currentLogo && currentLogo.trim() !== '') {
      setPreviewUrl(currentLogo)
    } else {
      setPreviewUrl(null)
    }
  }, [currentLogo])

  /** ファイルを選択した時の処理 */
  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const maxSize = 500 * 1024
      if (file.size > maxSize) {
        alert(t('logo.tooLarge'))
        return
      }
      void onLogoSelect(file)
    } else {
      alert(t('logo.notImage'))
    }
  }
  /** ドラッグオーバーした時の処理 */
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }
  /** ドラッグリーブした時の処理 */
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }
  /** ドロップした時の処理 */
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }
  /** ファイルインプットが変更された時の処理 */
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }
  /** クリックした時の処理 */
  const handleClick = () => {
    fileInputRef.current?.click()
  }
  /** ロゴを削除した時の処理 */
  const handleRemoveLogo = () => {
    setPreviewUrl(null)
    void onLogoRemove()
  }

  /** Render */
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
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleClick()
          }
        }}
        role="button"
        tabIndex={0}
      >
        {/** ロゴがある場合 */}
        {previewUrl ? (
          <div className="logoPreview">
            <img src={previewUrl} alt={t('logo.title')} />
          </div>
        ) : (
          /** ロゴがない場合 */
          <div className="logoUploadPlaceholder">
            <p>{t('logo.placeholder')}</p>
            <p className="uploadHint">{t('logo.formats')}</p>
          </div>
        )}
      </div>
      {/** ロゴがある場合 */}
      {previewUrl && (
        <Button
          className="removeLogoButton submitButton secondary"
          onClick={handleRemoveLogo}
          text={t('logo.remove')}
          icon={<FaTrashAlt />}
        />
      )}
      {/** ファイルインプット */}
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileInputChange} style={{ display: 'none' }} />
    </div>
  )
}
