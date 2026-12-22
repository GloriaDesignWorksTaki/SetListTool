import React, { useEffect, useState } from "react";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";
import SetlistTool from "@/components/organisms/SetlistTool";
import { LocaleHead } from "@/components/atoms/LocaleHead";
import { LoadingSpinner } from "@/components/atoms/LoadingSpinner";
import { useLocale } from "@/contexts/LocaleContext";

/** HomePage Component */
const Home: NextPage = () => {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { data: session, status } = useSession();
  const { t } = useLocale();

  /** ログイン状態の確認 */
  useEffect(() => {
    if (status === "loading") {
      return;
    }
    if (!session) {
      router.push("/login");
    } else {
      setLoading(false);
    }
  }, [session, status, router]);

  if (loading || status === "loading") {
    return (
      <main>
        <div className="setlistLoading">
          <LoadingSpinner size="large" />
          <p>{t("common.loading")}</p>
        </div>
      </main>
    );
  }

  /** Render */
  return (
    <main>
      <LocaleHead titleKey="meta.homeTitle" descriptionKey="meta.homeDescription" />
      <section>
        <div className="wrapper">
          <SetlistTool />
        </div>
      </section>
    </main>
  );
};

export default Home;
