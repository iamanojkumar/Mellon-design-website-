import type { Block } from "@/lib/blocks";
import { getIndustries } from "@/lib/content";
import { DEFAULT_INDUSTRY, getIndustryArt } from "@/lib/industry-images";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/motion/HeroSequence";
import { SwiftUpText } from "@/components/motion/SwiftUpText";
import { IndustryTags } from "./IndustryTags";
import styles from "./HomeBlocks.module.css";

export function IndustriesChips({
  block,
  locale,
}: {
  block: Extract<Block, { type: "industriesChips" }>;
  locale: string;
}) {
  return (
    <section className={`${styles.section} ${styles.lavenderBand} ${styles.industries}`}>
      <Container>
        <div className={styles.sectionHead}>
          <FadeIn as="span" whenVisible className={styles.eyebrow}>
            {block.eyebrow}
          </FadeIn>
          <h2 className={styles.sectionHeadline}>
            <SwiftUpText text={block.headline} whenVisible />
          </h2>
          <p className={styles.sectionBody}>
            <SwiftUpText text={block.body} whenVisible lineDelay={0.12} delay={0.2} />
          </p>
        </div>
        <IndustryTags
          defaultSlug={DEFAULT_INDUSTRY}
          industries={getIndustries(locale).map(({ slug, name }) => ({
            slug,
            name,
            href: `/${locale}/industries/${slug}`,
            art: getIndustryArt(slug),
          }))}
        />
      </Container>
    </section>
  );
}
