import React from 'react'

/** Button Component Props */
interface ButtonProps {
  type?: 'button' | 'submit' | 'reset' //ボタンのタイプ
  onClick?: () => void //クリック時の処理
  disabled?: boolean //無効かどうか
  className?: string //クラス名
  text: string //テキスト
  icon?: React.ReactNode //アイコン
}

/** Button Component */
export const Button: React.FC<ButtonProps> = ({
  type = 'button', //ボタンのタイプ
  onClick, //クリック時の処理
  disabled = false, //無効かどうか
  className = '', //クラス名
  text, //テキスト
  icon, //アイコン
}) => {
  /** Render */
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`button ${className}`} >
      {icon && <span className="button-icon">{icon}</span>}
      <span className="button-text">{text}</span>
    </button>
  )
}