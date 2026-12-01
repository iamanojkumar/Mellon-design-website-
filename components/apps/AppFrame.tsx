import styles from "./Apps.module.css";

/**
 * An app's editor, full screen: its static files in public/apps/{slug}/ in an
 * iframe that fills the viewport. The iframe keeps the app's own canvas,
 * styles, keyboard shortcuts and scrolling apart from the site; data-lenis-prevent
 * stops smooth scrolling from taking the wheel over it.
 *
 * The query string hands the app what its subscribe block (subscribe.js) needs:
 * the visitor's locale (stored with the sign-up, and for the privacy link) and
 * the public Turnstile sitekey.
 */
export function AppFrame({ src, title, locale }: { src: string; title: string; locale: string }) {
  const query = new URLSearchParams({ locale });
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY;
  if (sitekey) query.set("sitekey", sitekey);

  return (
    <iframe
      className={styles.frame}
      src={`${src}?${query}`}
      title={title}
      data-lenis-prevent=""
      allow="fullscreen"
    />
  );
}
