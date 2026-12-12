import "flag-icons/css/flag-icons.min.css";
import { localeHref } from "@/lib/locale-links";
import type { LanguageGroup } from "@/lib/mega-menu";
import styles from "./Header.module.css";

/** A mega-menu category with more entries than this spans two columns. */
export const WIDE_GROUP_MIN = 5;

/** One locale in a language menu: flag, then country. Shared by the header and the footer. */
export function LanguageLink({
  item,
  locale,
  pathname,
  pageLocales,
  className,
}: {
  item: LanguageGroup["items"][number];
  locale: string;
  pathname: string;
  pageLocales: string[] | null;
  className?: string;
}) {
  return (
    // A locale change swaps <html lang>, fonts and market theme, so load the new locale as a
    // fresh document (no curtain, no in-place remount of the whole tree).
    <a
      href={localeHref(item.code, { locale, pathname, pageLocales })}
      hrefLang={item.code}
      lang={item.code}
      className={className}
      aria-current={item.code === locale ? "true" : undefined}
      data-no-transition
    >
      <span className={styles.languageName}>
        <span className={`fi fi-${item.market.toLowerCase()} ${styles.flag}`} aria-hidden="true" />
        {item.country}
      </span>
    </a>
  );
}
