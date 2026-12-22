import React from 'react'

/** Props for ErrorBoundary Component */
type ErrorBoundaryProps = {
  children: React.ReactNode
  fallback: React.ReactNode
}

/** State for ErrorBoundary Component */
type ErrorBoundaryState = {
  hasError: boolean
}

/**
 * ErrorBoundary Component
 * @param children - 子要素
 * @param fallback - フォールバック要素
 * @returns ErrorBoundary Component
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  /** State */
  state: ErrorBoundaryState = { hasError: false }
  /** エラーが発生した時の状態 */
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }
  /** エラーが発生した時の処理 */
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Unhandled UI error:', error, info.componentStack)
  }
  /** Render */
  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}
