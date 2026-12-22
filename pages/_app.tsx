import { AppProps } from "next/app";
import Head from "next/head";
import "@/styles/reset.css"
import "@/styles/global.css"
import { SessionProvider } from "next-auth/react";
import Header from "@/components/organisms/Header";
import Footer from "@/components/organisms/Footer";
import { useRouter } from "next/router";
import { BandProvider } from "@/contexts/BandContext";
import { SupabaseAuthProvider } from "@/contexts/SupabaseAuthContext";
import { LocaleProvider, useLocale } from "@/contexts/LocaleContext";
import { LangSelect } from "@/components/atoms/LangSelect";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const AppErrorFallback = () => {
  const { t } = useLocale()
  return (
    <main>
      <div className="wrapper">
        <p className="errorMessage">{t('error.unexpected')}</p>
      </div>
    </main>
  )
}

/** App Component */
const App = ({ Component, pageProps }: AppProps) => {
  const router = useRouter();
  const isAuthPage =
    router.pathname === '/login' ||
    router.pathname === '/signup' ||
    router.pathname === '/forgot-password' ||
    router.pathname === '/reset-password';

  /** Render */
  return (
    <>
    <Head>
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    </Head>
    <SessionProvider session={pageProps.session} refetchInterval={45 * 60} refetchOnWindowFocus={false} >
      <LocaleProvider>
        <ErrorBoundary fallback={<AppErrorFallback />}>
          <SupabaseAuthProvider>
            <BandProvider>
              {isAuthPage && <LangSelect floating />}
              {!isAuthPage && <Header />}
              <Component {...pageProps} />
              {!isAuthPage && <Footer />}
            </BandProvider>
          </SupabaseAuthProvider>
        </ErrorBoundary>
      </LocaleProvider>
    </SessionProvider>
    </>
  )
}

export default App;
