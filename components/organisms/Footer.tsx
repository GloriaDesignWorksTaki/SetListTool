import Link from 'next/link'
import { useLocale } from '@/contexts/LocaleContext'

/** Props for Footer Component */
interface FooterProps {
  href: string
}

/**
 * Footer Component
 * @param href - リンク先
 * @returns Footer Component
 */
const Footer: React.FC<FooterProps> = ({ href }) => {
  const { t } = useLocale()
  const year = new Date().getFullYear().toString()
  /** Render */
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
