import React from 'react'

interface ToastProps {
  message: string
  isVisible: boolean
  onClose: () => void
}

export const Toast: React.FC<ToastProps> = ({ message, isVisible, onClose }) => {
  if (!isVisible) return null

  return (
    <div className="toast" onClick={onClose} role="status">
      {message}
    </div>
  )
}
