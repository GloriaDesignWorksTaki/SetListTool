import { AppProps } from "next/app";
import "@/styles/reset.css"
import "@/styles/global.css"
import { SessionProvider } from "next-auth/react";
import Header from "@/components/organisms/Header";
import Footer from "@/components/organisms/Footer";
import { useRouter } from "next/router";
import { BandProvider } from "@/contexts/BandContext";
import { SupabaseAuthProvider } from "@/contexts/SupabaseAuthContext";
import { LocaleProvider } from "@/contexts/LocaleContext";
import { LangSelect } from "@/components/atoms/LangSelect";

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
    <SessionProvider
      session={pageProps.session} //セッション
      refetchInterval={45 * 60} //リフェッチインターバル
      refetchOnWindowFocus={false} //ウィンドウフォーカス時にリフェッチ
    >
      <LocaleProvider>
        <SupabaseAuthProvider>
          <BandProvider>
            {isAuthPage && <LangSelect floating />}
            {!isAuthPage && <Header />}
            <Component {...pageProps} />
            {!isAuthPage && <Footer />}
          </BandProvider>
        </SupabaseAuthProvider>
      </LocaleProvider>
    </SessionProvider>
  )
}

export default App;
