import Head from 'next/head'
import { useLocale } from '@/contexts/LocaleContext'
import type { MessageKey } from '@/i18n/messages'

/** LocaleHead Component Props */
interface LocaleHeadProps {
  titleKey: MessageKey //タイトルキー
  descriptionKey: MessageKey //説明キー
}

/** LocaleHead Component */
export const LocaleHead = ({ titleKey, descriptionKey }: LocaleHeadProps) => {
  const { t } = useLocale()

  /** Render */
  return (
    <Head>
      <title>{`${t(titleKey)} | Setlist Maker`}</title>
      <meta name="description" content={t(descriptionKey)} />
      <link rel="icon" href="favicon.ico" />
    </Head>
  )
}
