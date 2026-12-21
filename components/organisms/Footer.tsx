'use client'

import Link from 'next/link'
import { useLocale } from '@/contexts/LocaleContext'

const Footer: React.FC = () => {
  const { t } = useLocale()
  const year = new Date().getFullYear().toString()

  return (
    <footer>
      <p className="copy">{t('footer.copy', { year })}</p>
      <p className="footerLinks">
        <Link href="/privacy-policy">{t('footer.privacy')}</Link>
      </p>
    </footer>
  )
}

export default Footer
