import React from 'react'

/** Input Component Props */
interface InputProps {
  type?: string //タイプ
  value: string //値
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void //変更時の処理
  placeholder?: string //プレースホルダー
  required?: boolean //必須かどうか
  className?: string //クラス名
}

/** Input Component */
export const Input: React.FC<InputProps> = ({
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  className = ''
}) => {
  // Render
  return (
    <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} className={`input ${className}`} />
  )
}