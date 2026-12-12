import type { CSSProperties } from "react";
import Image from "next/image";
import type { Block } from "@/lib/blocks";
import { getServices, getSiteContent } from "@/lib/content";
import { getServiceImage } from "@/lib/service-images";
import { Container } from "@/components/ui/Container";
import { PhotoFrame } from "@/components/motion/PhotoFrame";
import { FadeIn } from "@/components/motion/HeroSequence";
import { SwiftUpText } from "@/components/motion/SwiftUpText";
import { RevealGroup } from "@/components/motion/RevealGroup";
import { CursorGlowLink } from "./CursorGlowLink";
import { GroupTintSection } from "./GroupTintSection";
import { StackedPanels } from "./StackedPanels";
import styles from "./HomeBlocks.module.css";

/** How much wider than its box a drifting photo is drawn (ParallaxImage's scale, 1 + 2 × 0.08). */
const PARALLAX_SCALE = 1.16;

/** Height of the strip of a covered group that stays in view: its name. */
const NAME_STRIP = 60;

/** Wide screens: the grid a group's cards and text fill. One row up to four cells, else two. */
function groupGrid(cards: number, hasIntro: boolean) {
  const cells = cards + (hasIntro ? 1 : 0);
  const rows = cells > 4 ? 2 : 1;
  const cols = Math.ceil(cells / rows);
  return { rows, cols, introCols: cols * rows - cards };
}

/**
 * Decorative: the service's name is right below it. Fills whatever height the card has spare.
 * In a one-row group (`tall`) that is most of the screen's height, so the crop shows the photo
 * much wider than its card, and `sizes` has to ask for that width or it would be scaled up.
 */
function CardPhoto({ slug, tall }: { slug: string; tall: boolean }) {
  const image = getServiceImage(slug);
  if (!image) return null;
  const ratio = (image.width / image.height) * PARALLAX_SCALE;
  const desktop = tall
    ? `max(350px, min(${Math.round(ratio * 600)}px, calc((100vh - 400px) * ${ratio.toFixed(2)})))`
    : `${Math.round(Math.max(390 * PARALLAX_SCALE, ratio * 260))}px`;
  return (
    <PhotoFrame className={styles.serviceMedia} parallax data-no-image-fx="">
      <Image
        src={image.src}
        alt=""
        fill
        quality={85}
        sizes={`(min-width: 900px) ${desktop}, (min-width: 640px) 58vw, 100vw`}
        style={{ objectPosition: image.position }}
      />
    </PhotoFrame>
  );
}

export function ServicesGrid({
  block,
  locale,
}: {
  block: Extract<Block, { type: "servicesGrid" }>;
  locale: string;
}) {
  const site = getSiteContent(locale);
  const services = getServices(locale);
  const desktopOnlyHidden = (category?: string) =>
    Boolean(category && block.hideOnDesktop?.includes(category));
  const groups = block.categories
    ? block.categories
        .map((category) => ({
          label: category.label,
          intro: category.intro,
          hidden: desktopOnlyHidden(category.id),
          items: services.filter((service) => service.category === category.id),
        }))
        .filter((group) => group.items.length > 0)
    : [{ label: "", intro: undefined, hidden: false, items: services }];
  // Groups that stack are all as tall as the screen allows, with the names of the covered
  // ones in view above the last.
  const fit = groups.length > 1;
  const gridStyle = (group: (typeof groups)[number]) => {
    const { rows, cols, introCols } = groupGrid(group.items.length, Boolean(group.intro));
    return { "--rows": rows, "--cols": cols, "--intro-cols": introCols } as CSSProperties;
  };
  const stackStyle = { "--strips": `${(groups.length - 1) * NAME_STRIP}px` } as CSSProperties;
  return (
    <GroupTintSection className={`${styles.section} ${styles.tintedBand}`} tints={3}>
      <Container>
        <div className={styles.sectionHead}>
          <FadeIn as="span" whenVisible className={styles.eyebrowDark}>
            {block.eyebrow}
          </FadeIn>
          <h2 className={styles.sectionHeadline}>
            <SwiftUpText text={block.headline} whenVisible />
          </h2>
          <p className={styles.sectionBody}>
            <SwiftUpText text={block.body} whenVisible lineDelay={0.12} delay={0.2} />
          </p>
        </div>
        {/* Wide screens stack the groups; phones and tablets stack the cards inside each group. */}
        <StackedPanels className={styles.stack} media="(min-width: 900px)" step={NAME_STRIP}>
        {groups.map((group) => (
          <div
            key={group.label}
            className={group.hidden ? `${styles.stackCard} ${styles.desktopHidden}` : styles.stackCard}
            data-group=""
            data-fit={fit || undefined}
            style={fit ? { ...gridStyle(group), ...stackStyle } : undefined}
          >
            {group.label && (
              <h3 className={styles.groupHeading}>
                <SwiftUpText text={group.label} whenVisible />
              </h3>
            )}
            <StackedPanels
              className={styles.cardStack}
              media="(max-width: 899px)"
              selector=":scope > * > a"
              step={12}
              belowPrevious={Boolean(group.label)}
            >
            <RevealGroup className={styles.grid}>
              {group.intro && (
                <div className={styles.groupIntro}>
                  <p className={styles.groupIntroTitle}>{group.intro.title}</p>
                  <p className={styles.groupIntroText}>{group.intro.text}</p>
                </div>
              )}
              {group.items.map((service) => (
                <CursorGlowLink
                  key={service.slug}
                  href={`/${locale}/services/${service.slug}`}
                  className={
                    !group.hidden && desktopOnlyHidden(service.category)
                      ? `${styles.card} ${styles.serviceCard} ${styles.desktopHidden}`
                      : `${styles.card} ${styles.serviceCard}`
                  }
                >
                  <CardPhoto
                    slug={service.slug}
                    tall={fit && groupGrid(group.items.length, Boolean(group.intro)).rows === 1}
                  />
                  <div className={styles.serviceText}>
                    <h4 className={styles.cardTitle}>{service.name}</h4>
                    <p className={styles.cardBody}>{service.tagline}</p>
                  </div>
                  <span className={styles.cardLink}>{site.common.learnMore}</span>
                </CursorGlowLink>
              ))}
            </RevealGroup>
            </StackedPanels>
          </div>
        ))}
        </StackedPanels>
      </Container>
    </GroupTintSection>
  );
}
