import ForgotPasswordForm from '@/components/organisms/ForgotPasswordForm'
import { LocaleHead } from '@/components/atoms/LocaleHead'

/** ForgotPasswordPage Component */
export default function ForgotPasswordPage() {
  /** Render */
  return (
    <main>
      <LocaleHead titleKey="meta.forgotTitle" descriptionKey="meta.forgotDescription" />
      <section>
        <div className="wrapper">
          <ForgotPasswordForm />
        </div>
      </section>
    </main>
  )
}
