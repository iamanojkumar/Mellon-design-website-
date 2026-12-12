import type { Block } from "@/lib/blocks";
import { Container } from "@/components/ui/Container";
import { Cta } from "@/components/cta/Cta";
import { HeroSequence, FadeIn } from "@/components/motion/HeroSequence";
import { SwiftUpText } from "@/components/motion/SwiftUpText";
import styles from "./HomeBlocks.module.css";

/** Both versions are in the page and CSS shows one, so the server HTML suits every width. */
function HeroText({ text, short, lineDelay, advanceOn }: {
  text: string;
  short?: string;
  lineDelay?: number;
  advanceOn?: "end" | "start";
}) {
  if (!short) return <SwiftUpText text={text} step={0} lineDelay={lineDelay} advanceOn={advanceOn} />;
  return (
    <>
      <span className={styles.heroShort}>
        <SwiftUpText text={short} step={0} lineDelay={lineDelay} advanceOn={advanceOn} />
      </span>
      <span className={styles.heroFull}>
        <SwiftUpText text={text} step={0} lineDelay={lineDelay} advanceOn={advanceOn} />
      </span>
    </>
  );
}

export function Hero({
  block,
  locale,
}: {
  block: Extract<Block, { type: "hero" }>;
  locale: string;
}) {
  const prefix = `/${locale}`;
  return (
    <section className={styles.hero}>
      <Container className={styles.heroInner}>
        <HeroSequence>
          <h1 className={styles.heroHeadline} data-short={block.headlineShort ? "" : undefined}>
            <HeroText text={block.headline} short={block.headlineShort} advanceOn="start" />
          </h1>
          <p className={styles.heroSubhead}>
            <HeroText text={block.subhead} short={block.subheadShort} lineDelay={0.12} />
          </p>
          <FadeIn step={1} className={styles.heroCtas}>
            <Cta label={block.primaryCta.label} href={`${prefix}${block.primaryCta.href}`} variant="primary" context="home" />
            <Cta label={block.secondaryCta.label} href={`${prefix}${block.secondaryCta.href}`} variant="secondary" context="home" />
          </FadeIn>
        </HeroSequence>
      </Container>
    </section>
  );
}
