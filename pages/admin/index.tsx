import { useEffect, useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import { useLocale } from '@/contexts/LocaleContext'
import type {
  AdminBandRow,
  AdminOverviewResponse,
  AdminUserRow,
} from '@/pages/api/admin/overview'

/** Props for AdminPage Component */
type TabId = 'users' | 'bands'

/**
 * AdminPage Component
 * @returns AdminPage Component
 */
export default function AdminPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { t, locale } = useLocale()
  const [tab, setTab] = useState<TabId>('users')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState<AdminOverviewResponse['stats'] | null>(null)
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [bands, setBands] = useState<AdminBandRow[]>([])

  /**
   * Format Date
   * @param value - 日付
   * @returns 日付
   */
  const formatDate = (value: string | null) => {
    if (!value) return '-'
    try {
      return new Date(value).toLocaleString(locale === 'ja' ? 'ja-JP' : 'en-US')
    } catch {
      return value
    }
  }

  /** ログイン状態の確認 */
  useEffect(() => {
    if (status === 'loading') return
    /** セッションがない場合 */
    if (!session) {
      router.replace('/login')
      return
    }
    /** 管理者権限がない場合 */
    if (!session.isAdmin) {
      router.replace('/')
      return
    }
    /** 管理者データの取得 */
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        /** 管理者データの取得 */
        const response = await fetch('/api/admin/overview')
        const data = (await response.json()) as AdminOverviewResponse & { error?: string }
        /** 管理者データの取得に失敗した場合 */
        if (!response.ok) {
          throw new Error(data.error || t('admin.loadFailed'))
        }
        setStats(data.stats)
        setUsers(data.users || [])
        setBands(data.bands || [])
      } catch (err) {
        const message = err instanceof Error ? err.message : t('admin.loadFailed')
        setError(message)
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [session, status, router, t])

  /** ローディング中の場合 */
  if (status === 'loading' || (session?.isAdmin && loading && !stats && !error)) {
    return (
      <main>
        <section>
          <div className="wrapper">
            <p>{t('common.loading')}</p>
          </div>
        </section>
      </main>
    )
  }
  /** 管理者権限がない場合 */
  if (!session?.isAdmin) {
    return null
  }
  /** Render */
  return (
    <main>
      <Head>
        <title>{`${t('admin.title')} | Setlist Maker`}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <section>
        <div className="wrapper adminPage">
          <h2 className="adminTitle">{t('admin.title')}</h2>
          <p className="desc">{t('admin.description')}</p>
          {error && <div className="errorMessage">{error}</div>}
          {/** 管理者データがある場合 */}
          {stats && (
            <div className="adminStats">
              <div className="adminStatItem">
                <span className="adminStatLabel">{t('admin.users')}</span>
                <span className="adminStatValue">{stats.userCount}</span>
              </div>
              <div className="adminStatItem">
                <span className="adminStatLabel">{t('admin.confirmed')}</span>
                <span className="adminStatValue">{stats.confirmedUserCount}</span>
              </div>
              <div className="adminStatItem">
                <span className="adminStatLabel">{t('admin.bands')}</span>
                <span className="adminStatValue">{stats.bandCount}</span>
              </div>
            </div>
          )}
          <div className="adminTabs">
            <button type="button" className={`adminTab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')} >{t('admin.users')}</button>
            <button type="button" className={`adminTab ${tab === 'bands' ? 'active' : ''}`} onClick={() => setTab('bands')} >{t('admin.bands')}</button>
          </div>
          {/** ユーザーの場合 */}
          {tab === 'users' && (
            <div className="adminTableWrap">
              <table className="adminTable">
                <thead>
                  <tr>
                    <th>{t('admin.email')}</th>
                    <th>{t('admin.band')}</th>
                    <th>{t('admin.confirmed')}</th>
                    <th>{t('admin.created')}</th>
                    <th>{t('admin.lastSignIn')}</th>
                  </tr>
                </thead>
                <tbody>
                  {/** ユーザーがいない場合 */}
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={5}>{t('admin.emptyUsers')}</td>
                    </tr>
                  ) : (
                    /** ユーザーがいる場合 */
                    users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.email || '-'}</td>
                        <td>{user.bandName || '-'}</td>
                        <td>{user.emailConfirmed ? t('admin.yes') : t('admin.no')}</td>
                        <td>{formatDate(user.createdAt)}</td>
                        <td>{formatDate(user.lastSignInAt)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
          {/** バンドの場合 */}
          {tab === 'bands' && (
            <div className="adminTableWrap">
              <table className="adminTable">
                <thead>
                  <tr>
                    <th>{t('admin.name')}</th>
                    <th>{t('admin.genre')}</th>
                    <th>{t('admin.userId')}</th>
                    <th>{t('admin.created')}</th>
                  </tr>
                </thead>
                <tbody>
                  {/** バンドがいない場合 */}
                  {bands.length === 0 ? (
                    <tr>
                      <td colSpan={4}>{t('admin.emptyBands')}</td>
                    </tr>
                  ) : (
                    /** バンドがいる場合 */
                    bands.map((band) => (
                      <tr key={band.id}>
                        <td>{band.name}</td>
                        <td>{band.genre || '-'}</td>
                        <td className="adminMono">{band.userId}</td>
                        <td>{formatDate(band.createdAt)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
