"use client";

import { useActionState, useEffect, useId, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { submitSubscribeForm, type SubscribeFormState } from "@/components/subscribe-form/actions";
import { FadeIn } from "@/components/motion/HeroSequence";
import { SwiftUpText } from "@/components/motion/SwiftUpText";
import { Turnstile } from "@/components/turnstile/Turnstile";
import type { SiteContent } from "@/lib/content";
import styles from "./SubscribeForm.module.css";

type SubscribeCopy = SiteContent["forms"]["subscribe"];

function SubmitButton({ label, sending, waiting }: { label: string; sending: string; waiting: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={styles.submit} disabled={pending || waiting}>
      {pending ? sending : label}
    </button>
  );
}

/**
 * Email sign-up block ("Subscribe"), reusable on any page like ContactForm:
 * heading, subtext, one email field. Collect only — the server action stores
 * the address (lib/subscribers.ts) and sends nothing. Copy is
 * `site.forms.subscribe`; `source` records where the form was.
 */
export function SubscribeForm({
  copy,
  locale,
  source,
  headingLevel = "h2",
}: {
  copy: SubscribeCopy;
  locale: string;
  source?: string;
  headingLevel?: "h2" | "h3";
}) {
  const [state, formAction] = useActionState<SubscribeFormState, FormData>(submitSubscribeForm, { status: "idle" });
  const [token, setToken] = useState<string | null>(null);
  const [checkFailed, setCheckFailed] = useState(false);
  const inputId = useId();
  const Heading = headingLevel;

  useEffect(() => {
    // A submission spends the token (the widget resets on `state` and issues a new one).
    if (state.status === "error") setToken(null);
  }, [state]);

  return (
    <div className={styles.block}>
      <Heading className={styles.heading}>
        <SwiftUpText text={copy.heading} whenVisible />
      </Heading>
      <p className={styles.subtext}>
        <SwiftUpText text={copy.subtext} whenVisible lineDelay={0.12} delay={0.2} />
      </p>

      {state.status === "success" ? (
        <p className={styles.success} role="status">
          {copy.successMessage}
        </p>
      ) : (
        <FadeIn whenVisible delay={0.35}>
          <form action={formAction} className={styles.form} noValidate>
            <input type="hidden" name="locale" value={locale} />
            {source && <input type="hidden" name="source" value={source} />}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
            />
            <label htmlFor={inputId} className="visually-hidden">
              {copy.emailLabel}
            </label>
            <div className={styles.row}>
              <input
                id={inputId}
                type="email"
                name="email"
                autoComplete="email"
                placeholder={copy.emailPlaceholder}
                required
                aria-invalid={state.status === "error" && state.error === "invalid_email"}
              />
              <SubmitButton label={copy.submitLabel} sending={copy.sending} waiting={!token && !checkFailed} />
            </div>
            <Turnstile
              action="subscribe"
              resetKey={state}
              onToken={(value) => {
                setToken(value);
                if (value) setCheckFailed(false);
              }}
              onError={() => setCheckFailed(true)}
            />
            {state.status === "error" && (
              <p className={styles.error} role="alert">
                {state.error === "invalid_email" ? copy.invalidEmail : copy.genericError}
              </p>
            )}
            <p className={styles.privacy}>
              {copy.privacyNote} <Link href={`/${locale}/privacy`}>{copy.privacyLink}</Link>.
            </p>
          </form>
        </FadeIn>
      )}
    </div>
  );
}
