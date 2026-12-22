import React from 'react'

/** Props for LoadingSpinner Component */
type LoadingSpinnerProps = {
  size?: 'small' | 'medium' | 'large' //サイズ
  color?: string //色
}
/** LoadingSpinner Component */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium', //サイズ
  color = 'var(--primary-color, #6670da)', //色
}) => {
  /** サイズマップ */
  const sizeMap = {
    small: '1rem',
    medium: '1.5rem',
    large: '2rem',
  }

  /** Render */
  return (
    <div className="loading-spinner" style={{ width: sizeMap[size], height: sizeMap[size] }}>
      <div className="spinner-circle" style={{ borderColor: `${color} transparent transparent transparent` }}></div>
    </div>
  )
}
