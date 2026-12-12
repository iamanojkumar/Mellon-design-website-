import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getIndustries,
  getService,
  getServices,
  getSiteContent,
} from "@/lib/content";
import { enabledLocaleCodes } from "@/lib/locale";
import { serviceCanonical } from "@/lib/canonical";
import { getServiceImage } from "@/lib/service-images";
import { isCompanyPagePublished } from "@/lib/company-pages";
import { breadcrumbJsonLd, buildMetadata, serviceJsonLd } from "@/lib/seo";
import { getSiteUrl } from "@/lib/env";
import { RelatedProjects } from "@/components/projects/RelatedProjects";
import { Container } from "@/components/ui/Container";
import { Cta } from "@/components/cta/Cta";
import { ContactForm } from "@/components/contact-form/ContactForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { ServicePricing } from "@/components/pricing/ServicePricing";
import { getEngagements, getServicePricing } from "@/lib/pricing";
import { FadeIn } from "@/components/motion/HeroSequence";
import { PhotoFrame } from "@/components/motion/PhotoFrame";
import { revealOnLoadClass } from "@/components/motion/attachReveal";
import { RevealGroup } from "@/components/motion/RevealGroup";
import { SwiftUpText } from "@/components/motion/SwiftUpText";
import styles from "./page.module.css";

export function generateStaticParams() {
  return enabledLocaleCodes.flatMap((locale) =>
    getServices(locale).map((service) => ({ locale, slug: service.slug })),
  );
}

export const dynamicParams = false;

type PageParams = { locale: string; slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getService(locale, slug);
  if (!service) return {};
  const site = getSiteContent(locale);
  return buildMetadata({
    locale,
    path: `/services/${slug}`,
    title: service.metaTitle ?? `${service.name} - ${site.org.name}`,
    description: service.metaDescription ?? service.summary,
    // Other languages keep their own service lists, so only link the locales that have this one.
    locales: enabledLocaleCodes.filter((code) => getServices(code).some((item) => item.slug === slug)),
    canonicalLocale: serviceCanonical(slug),
  });
}

/**
 * The service's photo across the whole width, behind the hero's text. Decorative: the headline
 * on it names the service. It is drawn larger than its frame (the crop, and the drift's 1.16),
 * so `sizes` asks for more than the screen's width.
 */
function HeroPhoto({ src }: { src: string }) {
  return (
    <PhotoFrame
      className={`${styles.heroPhoto} ${revealOnLoadClass}`}
      parallax
      reveal={false}
      data-no-image-fx=""
    >
      <Image
        src={src}
        alt=""
        fill
        priority
        sizes="(min-width: 1300px) 116vw, (min-width: 900px) 1520px, max(860px, 116vw)"
      />
    </PhotoFrame>
  );
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { locale, slug } = await params;
  const service = getService(locale, slug);
  if (!service) notFound();

  const site = getSiteContent(locale);
  const page = site.servicesPage;
  const form = site.forms.contact;
  const industries = getIndustries(locale);
  const relatedIndustries = industries.filter((industry) =>
    service.relatedIndustries.includes(industry.slug),
  );
  const relatedServices = getServices(locale).filter((other) =>
    service.relatedServices?.includes(other.slug),
  );
  const localePrefix = `/${locale}`;
  const siteUrl = getSiteUrl();
  const path = `/services/${slug}`;
  const pricing = getServicePricing(locale, slug);
  const photo = getServiceImage(slug);
  const tone = photo?.tone ?? "light";
  // Hidden until there are projects to show; flip to bring the block back.
  const showUsedIn = false;
  const closing = page.detail.readyHeadline
    .replace("{nameLower}", service.name.toLocaleLowerCase(locale))
    .replace("{name}", service.name);

  return (
    <>
      <JsonLd data={serviceJsonLd(siteUrl, service, `${localePrefix}${path}`)} />
      <JsonLd
        data={breadcrumbJsonLd(siteUrl, [
          { name: site.common.home, path: localePrefix },
          { name: page.label, path: `${localePrefix}/services` },
          { name: service.name, path: `${localePrefix}${path}` },
        ])}
      />
      {service.faqs && service.faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: service.faqs.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          }}
        />
      )}

      <section className={styles.hero} data-tone={tone}>
        {photo && <HeroPhoto src={photo.hero} />}
        <div className={styles.heroPanel}>
          <div className={styles.panelInner}>
            <div>
              <nav className={styles.breadcrumb} aria-label={site.common.breadcrumbAria}>
                <Link href={`${localePrefix}/services`}>{page.label}</Link>
                <span aria-hidden="true">/</span>
                <span>{service.name}</span>
              </nav>
              <h1 className={styles.headline}>
                <SwiftUpText text={service.headline ?? service.name} whenVisible />
              </h1>
              <p className={styles.tagline}>
                <FadeIn as="span" whenVisible delay={0.2}>
                  {service.tagline}
                </FadeIn>
              </p>
            </div>
            <div>
              <p className={styles.summary}>
                <SwiftUpText text={service.summary} whenVisible lineDelay={0.12} delay={0.2} />
              </p>
              <FadeIn whenVisible delay={0.4}>
                <Cta
                  label={site.common.startProject}
                  href="#quote"
                  context="service"
                  variant={tone === "dark" ? "secondary" : "primary"}
                />
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.body}>
        <Container className={styles.bodyGrid}>
          <div>
            <h2 className={styles.blockHeading}>
              <SwiftUpText text={page.detail.included} whenVisible />
            </h2>
            <RevealGroup as="ul" className={styles.deliverables}>
              {service.deliverables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </RevealGroup>
            {isCompanyPagePublished(locale, "ai") && (
              <p className={styles.aiLink}>
                <Link href={`${localePrefix}/about/ai`}>{page.detail.aiLink}</Link>
              </p>
            )}
          </div>

          {service.exclusions && service.exclusions.length > 0 && (
            <div>
              <h2 className={styles.blockHeading}>
                <SwiftUpText text={page.detail.notIncluded} whenVisible />
              </h2>
              <RevealGroup as="ul" className={styles.exclusions}>
                {service.exclusions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </RevealGroup>
            </div>
          )}

          {showUsedIn && relatedIndustries.length > 0 && (
            <div>
              <h2 className={styles.blockHeading}>
                <SwiftUpText text={page.detail.usedIn} whenVisible />
              </h2>
              <RevealGroup as="ul" className={styles.relatedList}>
                {relatedIndustries.map((industry) => (
                  <li key={industry.slug}>
                    <Link href={`${localePrefix}/industries/${industry.slug}`}>
                      {industry.name}
                    </Link>
                  </li>
                ))}
              </RevealGroup>
            </div>
          )}
        </Container>
      </section>

      <RelatedProjects locale={locale} service={service.slug} />

      {service.process && service.process.length > 0 && (
        <section className={`${styles.body} ${styles.tinted}`}>
          <Container>
            <h2 className={styles.blockHeading}>
              <SwiftUpText text={page.detail.processHeading} whenVisible />
            </h2>
            <RevealGroup as="ol" className={styles.steps}>
              {service.process.map((step) => (
                <li key={step.title} className={styles.step}>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </RevealGroup>
          </Container>
        </section>
      )}

      {pricing && (
        <ServicePricing
          pricing={pricing}
          engagements={pricing.showEngagements ? getEngagements(locale) : []}
          labels={page.pricing} ctaHref="#quote" />
      )}

      {service.faqs && service.faqs.length > 0 && (
        <section className={styles.body}>
          <Container>
            <h2 className={styles.blockHeading}>
              <SwiftUpText text={page.detail.faqHeading} whenVisible />
            </h2>
            <RevealGroup className={styles.faq}>
              {service.faqs.map((item, i) => (
                <details key={item.question} className={styles.faqItem} open={i === 0}>
                  <summary className={styles.faqQuestion}>{item.question}</summary>
                  <p className={styles.faqAnswer}>{item.answer}</p>
                </details>
              ))}
            </RevealGroup>
          </Container>
        </section>
      )}

      {relatedServices.length > 0 && (
        <section className={styles.bodyCompact}>
          <Container>
            <h2 className={styles.blockHeading}>
              <SwiftUpText text={page.detail.relatedServices} whenVisible />
            </h2>
            <RevealGroup as="ul" className={styles.relatedList}>
              {relatedServices.map((other) => (
                <li key={other.slug}>
                  <Link href={`${localePrefix}/services/${other.slug}`}>{other.name}</Link>
                </li>
              ))}
            </RevealGroup>
          </Container>
        </section>
      )}

      <section id="quote" className={styles.closing} data-closing="">
        <Container className={styles.closingInner}>
          <h2 className={styles.closingHeadline}>
            <SwiftUpText text={closing} whenVisible />
          </h2>
          <div className={styles.closingForm}>
            <ContactForm
              successMessage={form.successMessage}
              submitLabel={form.submitLabel}
              labels={form.labels}
              privacyHref={`${localePrefix}/privacy`}
              locale={locale}
            />
          </div>
        </Container>
      </section>
    </>
  );
}
