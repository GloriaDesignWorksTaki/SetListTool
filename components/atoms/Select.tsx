import React from 'react'

/** Props for Select Component */
interface SelectProps {
  value: string //選択された値
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void //選択が変更された時の処理
  required?: boolean //必須かどうか
  className?: string //クラス名
  children: React.ReactNode //子要素
}

/** Select Component */
export const Select: React.FC<SelectProps> = ({
  value, //選択された値
  onChange, //選択が変更された時の処理
  required = false, //必須かどうか
  className = '', //クラス名
  children, //子要素
}) => {
  /** Render */
  return (
    <select value={value} onChange={onChange} required={required} className={`select ${className}`} >
      {children}
    </select>
  )
}