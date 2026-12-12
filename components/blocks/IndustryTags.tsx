"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/motion/HeroSequence";
import { TINT_SECTION, type IndustryArt } from "@/lib/industry-images";
import styles from "./HomeBlocks.module.css";

type IndustryTag = { slug: string; name: string; href: string; art: IndustryArt | null };

/**
 * The industry tags, and the artwork of the one being hovered (or focused with the keyboard),
 * or of `defaultSlug` when none is: behind the tags, at the section's right edge, running a little past the edge of the screen. It is
 * placed against the section, which must be the nearest positioned ancestor. Wide
 * screens only. The default image loads as the section comes near; the others are not requested
 * until the pointer or focus reaches the tags.
 */
export function IndustryTags({
  industries,
  defaultSlug,
}: {
  industries: IndustryTag[];
  defaultSlug: string;
}) {
  const [active, setActive] = useState<string | null>(null);
  const [armed, setArmed] = useState(false);

  const shown = active ?? defaultSlug;
  const tint = industries.find(({ slug }) => slug === shown)?.art?.tint;

  const show = (slug: string) => {
    setArmed(true);
    setActive(slug);
  };

  return (
    <>
      {TINT_SECTION && (
        <div className={styles.industryTint} style={{ backgroundColor: tint }} aria-hidden="true" />
      )}
      <div className={styles.industryArt} aria-hidden="true">
        <FadeIn whenVisible className={styles.industryArtFrame}>
          {industries.map(
            ({ slug, art }) =>
              art &&
              (armed || slug === defaultSlug) && (
                <Image
                  key={slug}
                  src={art.src}
                  alt=""
                  fill
                  loading={slug === defaultSlug ? "lazy" : "eager"}
                  sizes="(min-width: 900px) 760px, 1px"
                  data-active={slug === shown || undefined}
                  data-no-image-fx=""
                />
              ),
          )}
        </FadeIn>
      </div>
      <div
        className={styles.industryList}
        onPointerEnter={() => setArmed(true)}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
      >
        {industries.map(({ slug, name, href }, index) => (
          <FadeIn key={slug} as="span" whenVisible delay={0.3 + index * 0.04}>
            <Link
              href={href}
              className={styles.industryChip}
              onPointerEnter={() => show(slug)}
              onFocus={() => show(slug)}
            >
              {name}
            </Link>
          </FadeIn>
        ))}
      </div>
    </>
  );
}
