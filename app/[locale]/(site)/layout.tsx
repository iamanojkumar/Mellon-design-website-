import type { ReactNode } from "react";
import { getSiteContent } from "@/lib/content";
import { Header } from "@/components/layout/Header";
import { getLanguageMenu, getMegaMenus } from "@/lib/mega-menu";
import { Footer } from "@/components/layout/Footer";
import { ChatWidget } from "@/components/assistant/ChatWidget";
import { isCompanyPagePublished } from "@/lib/company-pages";
import styles from "./layout.module.css";

/**
 * Chrome for the marketing site. The route group adds nothing to the URL; it
 * exists so landing pages ((landing-pages) next door) can have a different
 * header and footer under the same locale layout.
 */
export default async function SiteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const site = getSiteContent(locale);
  const languages = getLanguageMenu(locale);

  return (
    <>
      <a href="#main" className="visually-hidden">
        {site.common.skipToContent}
      </a>
      <Header locale={locale} nav={site.nav.primary} cta={site.nav.cta} common={site.common} mega={getMegaMenus(locale)} languages={languages} />
      <main id="main" className={styles.main}>{children}</main>
      <ChatWidget
        locale={locale}
        copy={site.assistant}
        form={site.forms.contact}
        aiPolicyHref={isCompanyPagePublished(locale, "ai") ? `/${locale}/about/ai` : null}
      />
      <Footer locale={locale} footer={site.footer} org={site.org} languageTitle={site.common.languageSwitcher.title} languages={languages} />
    </>
  );
}
