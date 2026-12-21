"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from 'next/router'
import { signOut, useSession } from 'next-auth/react'
import { useBand } from '@/contexts/BandContext'
import Image from 'next/image'
import { LangSelect } from '@/components/atoms/LangSelect'
import { Modal } from '@/components/atoms/Modal'
import { useLocale } from '@/contexts/LocaleContext'

const Header: React.FC = () => {
  const router = useRouter()
  const { data: session } = useSession()
  const { bandName, loading } = useBand()
  const { t } = useLocale()
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogoutClick = (e: React.MouseEvent) => {
    e.preventDefault()
    setLogoutOpen(true)
  }

  const handleLogoutConfirm = async () => {
    setLoggingOut(true)
    try {
      await signOut({ redirect: false })
      setLogoutOpen(false)
      router.push('/login')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <>
      <header>
        <Image src="/img/logo-white.webp" alt="logo" width={30} height={30} />
        <h1>Setlist Maker</h1>
        <div className="headerContent">
          <nav>
            <ul>
              <li><Link href="/">{t('nav.home')}</Link></li>
              <li><Link href="/settings">{t('nav.settings')}</Link></li>
              {session?.isAdmin && (
                <li><Link href="/admin">{t('nav.admin')}</Link></li>
              )}
              <li>
                <Link href="/login" onClick={handleLogoutClick}>{t('nav.logout')}</Link>
              </li>
            </ul>
          </nav>
          <LangSelect />
          {!loading && ( <div className="bandName">{bandName}</div> )}
        </div>
      </header>

      <Modal
        isOpen={logoutOpen}
        onClose={() => !loggingOut && setLogoutOpen(false)}
        title={t('nav.logout')}
      >
        <p>{t('nav.logoutConfirm')}</p>
        <div className="logoutModalActions">
          <button
            type="button"
            className="submitButton secondary"
            onClick={() => setLogoutOpen(false)}
            disabled={loggingOut}
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className={`submitButton ${loggingOut ? 'loading' : ''}`}
            onClick={() => void handleLogoutConfirm()}
            disabled={loggingOut}
          >
            <span>{loggingOut ? t('auth.processing') : t('nav.logoutConfirmAction')}</span>
          </button>
        </div>
      </Modal>
    </>
  )
}

export default Header;
