import Link from "next/link";
import { getSiteContent } from "@/lib/content";
import { defaultLocale } from "@/lib/locale";
import { Container } from "@/components/ui/Container";

export default function LocaleNotFound() {
  const { notFound } = getSiteContent(defaultLocale);
  return (
    <section style={{ padding: "calc(6rem + var(--header-space, 0px)) 0 6rem" }}>
      <Container>
        <span
          style={{
            display: "inline-block",
            fontSize: "0.8125rem",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            background: "var(--gradient-brand)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            marginBottom: "0.75rem",
          }}
        >
          {notFound.eyebrow}
        </span>
        <h1 style={{ fontSize: "clamp(2.75rem, 5vw, 3.5rem)", marginBottom: "1rem" }}>
          {notFound.headline}
        </h1>
        <p style={{ color: "var(--color-fg-muted)", fontSize: "1.25rem", marginBottom: "2rem" }}>
          {notFound.body}
        </p>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            padding: "0.9rem 1.75rem",
            borderRadius: "999px",
            background: "var(--color-ink)",
            color: "var(--color-paper)",
            fontWeight: 600,
          }}
        >
          {notFound.back}
        </Link>
      </Container>
    </section>
  );
}
