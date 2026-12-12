"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import "flag-icons/css/flag-icons.min.css";
import type { SiteContent } from "@/lib/content";
import { AnimatedLogo } from "@/components/brand/AnimatedLogo";
import { Cta } from "@/components/cta/Cta";
import { FadeIn } from "@/components/motion/HeroSequence";
import { LanguageIcon } from "@/components/layout/LanguageIcon";
import { NavSlideLink } from "@/components/layout/NavSlideLink";
import { getLocaleConfig } from "@/lib/locale";
import { localeHref, readPageLocales } from "@/lib/locale-links";
import type { LanguageGroup, MegaMenus } from "@/lib/mega-menu";
import styles from "./Header.module.css";

/** Seconds before the header fades in on page load; nav and buttons share it (the logo wordmark uses the same). */
const LOAD_DELAY = 0.4;

/** Scroll depth (px) above which the header always shows in full. */
const FULL_ABOVE = 80;

/** Scrolling down this far (px) shortens the header to the icon and a menu button. */
const CONDENSE_AFTER = 8;

/** Scrolling back up this far (px) brings the full header back; more than
    CONDENSE_AFTER so a small correction upwards doesn't replay the animation. */
const EXPAND_AFTER = 40;

/** The header shows its nav links from this width; below it they always live in the menu. */
const DESKTOP = "(min-width: 900px)";

/** Milliseconds the mega-menu stays open after the pointer leaves it. */
const MEGA_CLOSE_DELAY = 150;
const MENU_CLOSE_MS = 500; // .sheet's clip-path transition

/** A mega-menu category with more entries than this spans two columns. */
const WIDE_GROUP_MIN = 5;

/** Key of the language panel, beside the nav hrefs that key the others. */
const LANGUAGE = "language";

type NavItem = { label: string; href: string };

/** Right-pointing chevron; rotated in CSS where it points back. */
function Chevron({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type HeaderProps = {
  locale: string;
  nav: NavItem[];
  cta: NavItem;
  common: SiteContent["common"];
  /** Mega-menu panels, keyed by nav href. Items without an entry stay plain links. */
  mega?: MegaMenus;
  /** The language menu's columns; it opens in the same panels as the nav items. */
  languages: LanguageGroup[];
};

export function Header({ locale, nav, cta, common, mega = {}, languages }: HeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState<string | null>(null);

  // The language links depend on which locales this page exists in, which only the document
  // says. They are rendered once the visitor reaches the header (undefined until then), so
  // the served HTML never carries a link to a page another market doesn't have.
  const [pageLocales, setPageLocales] = useState<string[] | null | undefined>(undefined);
  const refreshLanguages = () => setPageLocales(readPageLocales());

  // Closing is delayed a beat so the pointer can cross the gap between a nav link and its
  // panel without the menu snapping shut; entering either one cancels the pending close.
  const closeTimer = useRef<number | null>(null);
  const cancelClose = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const openMega = (href: string) => {
    cancelClose();
    if (href === LANGUAGE) refreshLanguages();
    setMegaOpen(href);
  };
  const closeMega = (delay = MEGA_CLOSE_DELAY) => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setMegaOpen(null), delay);
  };
  useEffect(() => cancelClose, []);

  useEffect(() => {
    setOpen(false);
    cancelClose();
    setMegaOpen(null);
  }, [pathname]);

  // Menu: a dropdown card, under the whole bar on phones and under the shortened header on
  // desktop. `panel` is the nav href whose submenu is showing
  // (null = the top level); a submenu slides in over the top level, Back slides it out.
  // On phones the bar's language button opens the card straight on the language list.
  const [panel, setPanel] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  // One menu button on each side of the box; only the side facing out is usable.
  const fullMenuButton = useRef<HTMLButtonElement>(null);
  const compactMenuButton = useRef<HTMLButtonElement>(null);
  const phoneLanguageButton = useRef<HTMLButtonElement>(null);

  // Scrolling down turns the header, like a box, to its compact side: just the icon and a
  // menu button. On phones it slides out of view instead. Scrolling up, or reaching the
  // top, brings the full header back.
  const [condensed, setCondensed] = useState(false);

  const closeMenu = (restoreFocus = false) => {
    setOpen(false);
    if (!restoreFocus) return;
    // The one on the side turned away is hidden, so focusing it does nothing.
    fullMenuButton.current?.focus();
    compactMenuButton.current?.focus();
  };

  useEffect(() => {
    // React 18 has no `inert` prop; a closed sheet must be out of the tab order and the
    // accessibility tree even while its closing animation plays.
    sheetRef.current?.toggleAttribute("inert", !open);
    if (!open) {
      // Back to the top level, once the closing animation is over.
      const reset = window.setTimeout(() => setPanel(null), MENU_CLOSE_MS);
      return () => window.clearTimeout(reset);
    }

    // The phone card fills the screen, so it locks the page; the desktop one leaves it scrolling.
    const desktop = window.matchMedia(DESKTOP);
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    if (!desktop.matches) html.style.overflow = "hidden";

    // The two forms are laid out differently, so crossing the breakpoint closes the menu.
    const close = () => setOpen(false);
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) close();
    };
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      html.style.overflow = prevOverflow;
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // A submenu steps back first; the top level closes the menu, and so does the
      // language list on phones, which was opened on its own.
      const onItsOwn = panel === LANGUAGE && !window.matchMedia(DESKTOP).matches;
      if (onItsOwn) {
        closeMenu();
        phoneLanguageButton.current?.focus();
      } else if (panel) setPanel(null);
      else closeMenu(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, panel]);

  // Move focus with the panels so keyboard and screen-reader users land where they look:
  // into a submenu on its Back button, and out of it on the item that opened it.
  const prevPanel = useRef<string | null>(null);
  useEffect(() => {
    const from = prevPanel.current;
    prevPanel.current = open ? panel : null;
    const sheet = sheetRef.current;
    if (!open || !sheet || from === panel) return;
    const target = panel
      ? sheet.querySelector<HTMLElement>(`[data-panel="${panel}"] [data-back]`)
      : sheet.querySelector<HTMLElement>(`[data-opens="${from}"]`);
    target?.focus({ preventScroll: true });
  }, [panel, open]);

  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMegaOpen(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [megaOpen]);

  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    let isCondensed = false;
    // Where the current run of scrolling turned around; distances are measured from here.
    let anchor = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = Math.max(window.scrollY, 0);
      const set = (next: boolean) => {
        isCondensed = next;
        anchor = y;
        setCondensed(next);
        if (next) {
          cancelClose();
          setMegaOpen(null);
        }
      };
      // An open menu hangs from the header as it is; leave it alone until it closes.
      if (openRef.current) {
        anchor = y;
      } else if (y < FULL_ABOVE) {
        if (isCondensed) set(false);
        anchor = y;
      } else if (isCondensed) {
        anchor = Math.max(anchor, y);
        if (anchor - y > EXPAND_AFTER) set(false);
      } else {
        anchor = Math.min(anchor, y);
        // Never fold the bar away while someone is tabbing through it.
        if (y - anchor > CONDENSE_AFTER && !barRef.current?.querySelector(":focus-visible")) set(true);
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const localePrefix = `/${locale}`;
  const homeHref = localePrefix;
  const language = getLocaleConfig(locale);

  const menuButton = (ref: RefObject<HTMLButtonElement>) => (
    <button
      ref={ref}
      type="button"
      className={styles.menuButton}
      aria-expanded={open}
      aria-controls="site-menu"
      onClick={() => {
        if (!open) setPanel(null);
        setOpen(!open);
      }}
    >
      <span className={styles.menuIcon} data-open={open} />
      <span className="visually-hidden">{open ? common.menuClose : common.menu}</span>
    </button>
  );

  /** A trigger in the bar with its mega-menu panel, opened by hover or focus. */
  const withMega = (key: string, trigger: ReactNode, columns: ReactNode) => (
    <span
      className={styles.megaItem}
      onMouseEnter={() => openMega(key)}
      onMouseLeave={() => closeMega()}
      onFocus={() => openMega(key)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeMega(0);
      }}
    >
      {trigger}
      <div className={styles.megaPanel} data-open={megaOpen === key} data-lenis-prevent>
        <div className={styles.megaInner}>{columns}</div>
      </div>
    </span>
  );

  /** One locale's link, for the bar's panel and the menu's. */
  const languageLink = (item: LanguageGroup["items"][number], className: string) => (
    // A locale change swaps <html lang>, fonts and market theme, so load the new locale as a
    // fresh document (no curtain, no in-place remount of the whole tree).
    <a
      href={localeHref(item.code, { locale, pathname, pageLocales: pageLocales ?? null })}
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

  return (
    <header
      ref={headerRef}
      className={styles.header}
      data-condensed={condensed || undefined}
      onPointerEnter={refreshLanguages}
    >
      <div ref={barRef} className={`${styles.face} ${styles.full}`} data-header-bar="">
        <div className={styles.glass} aria-hidden="true" />
        <Link href={homeHref} className={styles.logo} aria-label={common.homeAria}>
          <AnimatedLogo />
        </Link>

        <nav className={styles.nav} aria-label={common.primaryNavAria}>
          {nav.map((item, index) => {
            const href = `${localePrefix}${item.href}`;
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);
            const groups = mega[item.href];
            const link = (
              <NavSlideLink
                href={href}
                className={isActive ? `${styles.navLink} ${styles.active}` : styles.navLink}
              >
                {item.label}
              </NavSlideLink>
            );
            return (
              <FadeIn key={item.href} as="span" whenVisible delay={LOAD_DELAY + index * 0.08}>
                {groups ? (
                  withMega(
                    item.href,
                    link,
                    groups.map((group) => (
                      <div
                        key={group.label}
                        className={group.items.length > WIDE_GROUP_MIN ? styles.megaWide : undefined}
                      >
                        <p className={styles.megaLabel}>{group.label}</p>
                        <ul className={styles.megaList}>
                          {group.items.map((entry) => (
                            <li key={entry.href}>
                              <Link href={entry.href} className={styles.megaLink}>
                                {entry.name}
                                {entry.tagline && <span className={styles.megaSub}>{entry.tagline}</span>}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )),
                  )
                ) : (
                  link
                )}
              </FadeIn>
            );
          })}
        </nav>

        <div className={styles.end}>
          <FadeIn whenVisible delay={LOAD_DELAY} className={styles.actions}>
            {withMega(
              LANGUAGE,
              // Opens on hover and focus like the nav links; the click is for touch screens.
              <button
                type="button"
                className={styles.langTrigger}
                aria-label={`${common.languageSwitcher.title}: ${language?.label ?? locale}`}
                aria-expanded={megaOpen === LANGUAGE}
                onClick={() => openMega(LANGUAGE)}
              >
                <LanguageIcon />
              </button>,
              pageLocales !== undefined &&
                languages.map((group) => (
                  <div
                    key={group.label}
                    className={group.items.length > WIDE_GROUP_MIN ? styles.megaWide : undefined}
                  >
                    <p className={styles.megaLabel}>{group.label}</p>
                    <ul className={styles.megaList}>
                      {group.items.map((item) => (
                        <li key={item.code}>{languageLink(item, styles.megaLink)}</li>
                      ))}
                    </ul>
                  </div>
                )),
            )}
            <div className={styles.ctaSlot}>
              <Cta label={cta.label} href={`${localePrefix}${cta.href}`} variant="primary" context="home" compact />
            </div>
          </FadeIn>

          <FadeIn as="span" whenVisible delay={LOAD_DELAY} className={styles.menuWrap}>
            <button
              ref={phoneLanguageButton}
              type="button"
              className={styles.langTrigger}
              aria-label={`${common.languageSwitcher.title}: ${language?.label ?? locale}`}
              aria-expanded={open && panel === LANGUAGE}
              aria-controls="site-menu"
              onClick={() => {
                if (open && panel === LANGUAGE) {
                  setOpen(false);
                  return;
                }
                refreshLanguages();
                setPanel(LANGUAGE);
                setOpen(true);
              }}
            >
              <LanguageIcon />
            </button>
            {menuButton(fullMenuButton)}
          </FadeIn>
        </div>
      </div>

      <div className={`${styles.face} ${styles.body}`} aria-hidden="true" />
      <div className={`${styles.face} ${styles.compact}`}>
        <div className={styles.glass} aria-hidden="true" />
        <Link href={homeHref} className={styles.logo} aria-label={common.homeAria}>
          <AnimatedLogo iconOnly />
        </Link>
        {menuButton(compactMenuButton)}
      </div>

      <div
        ref={sheetRef}
        className={styles.sheet}
        id="site-menu"
        style={{ "--rows": nav.length } as CSSProperties}
        data-open={open}
        data-sub={panel ? (panel === LANGUAGE ? "language" : "") : undefined}
        data-lenis-prevent
      >
        <div className={styles.sheetPanels}>
          <nav className={styles.sheetPanel} data-panel="root" aria-label={common.primaryNavAria}>
            <ul className={styles.sheetList}>
              {nav.map((item, index) => {
                const href = `${localePrefix}${item.href}`;
                const isActive = pathname === href || pathname.startsWith(`${href}/`);
                const rowStyle = { "--i": index } as CSSProperties;
                return (
                  <li key={item.href} className={styles.sheetItem} style={rowStyle}>
                    {mega[item.href] ? (
                      <button
                        type="button"
                        className={styles.sheetLink}
                        data-active={isActive || undefined}
                        data-opens={item.href}
                        aria-expanded={panel === item.href}
                        onClick={() => setPanel(item.href)}
                      >
                        <span>{item.label}</span>
                        <Chevron className={styles.sheetChevron} />
                      </button>
                    ) : (
                      <Link
                        href={href}
                        className={styles.sheetLink}
                        data-active={isActive || undefined}
                        aria-current={pathname === href ? "page" : undefined}
                        onClick={() => closeMenu()}
                      >
                        <span>{item.label}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {nav.map((item) => {
            const groups = mega[item.href];
            if (!groups) return null;
            const href = `${localePrefix}${item.href}`;
            const isCurrent = panel === item.href;
            return (
              <div
                key={item.href}
                className={`${styles.sheetPanel} ${styles.sheetSub}`}
                data-panel={item.href}
                data-current={isCurrent}
              >
                <button type="button" className={styles.sheetBack} data-back onClick={() => setPanel(null)}>
                  <Chevron className={styles.sheetBackIcon} />
                  {common.menuBack}
                </button>
                <div className={styles.sheetSubHead}>
                  <p className={styles.sheetSubTitle}>{item.label}</p>
                  <Link href={href} className={styles.sheetViewAll} onClick={() => closeMenu()}>
                    {common.menuViewAll}
                    <Chevron />
                  </Link>
                </div>
                {groups.map((group) => (
                  <div key={group.label} className={styles.sheetGroup}>
                    {/* Not a heading: the header sits above the page's <h1>. */}
                    <p className={styles.sheetGroupLabel}>{group.label}</p>
                    <ul className={styles.sheetSubList}>
                      {group.items.map((entry) => (
                        <li key={entry.href}>
                          <Link
                            href={entry.href}
                            className={styles.sheetSubLink}
                            aria-current={pathname === entry.href ? "page" : undefined}
                            onClick={() => closeMenu()}
                          >
                            {entry.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            );
          })}

          <div
            className={`${styles.sheetPanel} ${styles.sheetSub}`}
            data-panel={LANGUAGE}
            data-current={panel === LANGUAGE}
          >
            <button type="button" className={styles.sheetBack} data-back onClick={() => setPanel(null)}>
              <Chevron className={styles.sheetBackIcon} />
              {common.menuBack}
            </button>
            <div className={styles.sheetSubHead}>
              <p className={styles.sheetSubTitle}>{common.languageSwitcher.title}</p>
            </div>
            {pageLocales !== undefined &&
              languages.map((group) => (
                <div key={group.label} className={styles.sheetGroup}>
                  <p className={styles.sheetGroupLabel}>{group.label}</p>
                  <ul className={styles.sheetSubList}>
                    {group.items.map((item) => (
                      <li key={item.code}>{languageLink(item, styles.sheetSubLink)}</li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        </div>

        {/* Close on the CTA too: on the contact page itself the route doesn't change. */}
        <div
          className={styles.sheetFooter}
          onClick={(event) => {
            if ((event.target as Element).closest("a[data-cta-context]")) closeMenu();
          }}
        >
          <Cta label={cta.label} href={`${localePrefix}${cta.href}`} variant="primary" context="home" className={styles.sheetCta} />
          <button
            type="button"
            className={styles.sheetLang}
            data-opens={LANGUAGE}
            aria-label={`${common.languageSwitcher.title}: ${language?.label ?? locale}`}
            aria-expanded={panel === LANGUAGE}
            onClick={() => {
              refreshLanguages();
              setPanel((current) => (current === LANGUAGE ? null : LANGUAGE));
            }}
          >
            {language?.label.split(" (")[0] ?? locale}
            <Chevron />
          </button>
        </div>
      </div>
    </header>
  );
}
