"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FadeIn } from "@/components/motion/HeroSequence";
import { LanguageIcon } from "@/components/layout/LanguageIcon";
import { LanguageLink, WIDE_GROUP_MIN } from "@/components/layout/LanguageLink";
import { getLocaleConfig } from "@/lib/locale";
import { readPageLocales } from "@/lib/locale-links";
import type { LanguageGroup } from "@/lib/mega-menu";
import styles from "./LanguageSwitcher.module.css";

/** Milliseconds the panel stays open after the pointer leaves it (as in the header). */
const CLOSE_DELAY = 150;

/**
 * The footer's language switcher: the header's icon and language panel, opening upwards.
 * The panel is positioned against the footer card, not the button, so it is as wide as the
 * card; nothing between the two may be positioned.
 */
export function LanguageSwitcher({
  locale,
  title,
  languages,
}: {
  locale: string;
  title: string;
  languages: LanguageGroup[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // The locales this page exists in, which only the document says. Links are rendered once the
  // visitor reaches the switcher (undefined until then), as in the header.
  const [pageLocales, setPageLocales] = useState<string[] | null | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  // A click right after a hover opened the panel must not shut it again.
  const byHover = useRef(false);

  const show = (hover: boolean) => {
    window.clearTimeout(closeTimer.current);
    if (!open) byHover.current = hover;
    setPageLocales(readPageLocales());
    setOpen(true);
  };

  useEffect(() => {
    setOpen(false);
    return () => window.clearTimeout(closeTimer.current);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (rootRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
      setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={styles.root}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <FadeIn whenVisible delay={0.1}>
        <button
          ref={triggerRef}
          type="button"
          className={styles.trigger}
          aria-label={`${title}: ${getLocaleConfig(locale)?.label ?? locale}`}
          aria-expanded={open}
          aria-controls="footer-languages"
          onClick={() => {
            if (open && !byHover.current) setOpen(false);
            else show(false);
            byHover.current = false;
          }}
        >
          <LanguageIcon />
        </button>
      </FadeIn>

      <div id="footer-languages" className={styles.panel} data-open={open} data-lenis-prevent>
        <p className={styles.title}>{title}</p>
        <div className={styles.columns}>
          {pageLocales !== undefined &&
            languages.map((group) => (
              <div key={group.label} className={group.items.length > WIDE_GROUP_MIN ? styles.wide : undefined}>
                <p className={styles.label}>{group.label}</p>
                <ul className={styles.list}>
                  {group.items.map((item) => (
                    <li key={item.code}>
                      <LanguageLink
                        item={item}
                        locale={locale}
                        pathname={pathname}
                        pageLocales={pageLocales}
                        className={styles.link}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
