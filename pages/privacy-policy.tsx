import { LocaleHead } from '@/components/atoms/LocaleHead'
import { PrivacyPolicyContent } from '@/components/molecules/PrivacyPolicyContent'
import { useLocale } from '@/contexts/LocaleContext'

/** PrivacyPolicyPage Component */
export default function PrivacyPolicyPage() {
  const { t } = useLocale()

  /** Render */
  return (
    <main>
      <LocaleHead titleKey="meta.privacyTitle" descriptionKey="meta.privacyDescription" />
      <section>
        <div className="wrapper">
          <div className="privacy-policy-container">
            <h1>{t('privacy.title')}</h1>
            <PrivacyPolicyContent variant="full" headingLevel="h2" updateDateClassName="privacy-policy-update-date" sectionClassName="privacy-policy-section" />
          </div>
        </div>
      </section>
    </main>
  )
}
