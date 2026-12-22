import React from 'react'

/** Input Component Props */
interface InputProps {
  id?: string //ID
  type?: string //タイプ
  value: string //値
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void //変更時の処理
  placeholder?: string //プレースホルダー
  required?: boolean //必須かどうか
  disabled?: boolean //無効かどうか
  autoComplete?: string //自動補完
  className?: string //クラス名
}

/** Input Component */
export const Input: React.FC<InputProps> = ({
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  autoComplete,
  className = '',
}) => {
  // Render
  return (
    <input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} disabled={disabled} autoComplete={autoComplete} className={`input ${className}`.trim()} />
  )
}

export default Input
