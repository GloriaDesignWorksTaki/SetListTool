import { useBand } from '@/contexts/BandContext'

/** Props for UseLogoReturn Component */
interface UseLogoReturn {
  logoUrl: string //ロゴURL
  loading: boolean //ローディング中かどうか
  refreshLogo: () => Promise<void> //再取得
}

/**
 * BandContext経由でロゴURLを取得する
 * @param _bandId - 互換のため受け取るが未使用
 * @returns ロゴURL
  */
export const useLogo = (_bandId?: string | null): UseLogoReturn => {
  const { logoUrl, loading, refetch } = useBand()
  /** ロゴURLの取得 */
  return { logoUrl, loading, refreshLogo: refetch }
}
