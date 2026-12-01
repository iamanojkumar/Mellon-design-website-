import "server-only";
import { z } from "zod";
import { verifyTurnstile } from "@/lib/turnstile";
import { defaultLocale, isEnabledLocale } from "@/lib/locale";

/**
 * Subscribe forms, server side: one pipeline shared by the SubscribeForm
 * component (server action) and the static apps (POST /api/subscribe).
 * Honeypot → Turnstile → email check → store in Supabase (table: subscribers).
 * Collect only: no notification or confirmation email is sent.
 */

export type SubscribeResult =
  | { status: "success" }
  | { status: "error"; error: "invalid_email" | "verification_failed" | "delivery_failed" };

export type SubscribeInput = {
  email: unknown;
  /** Honeypot field; anything in it means a bot. */
  website?: unknown;
  turnstileToken: unknown;
  locale: unknown;
  /** Where the form was, e.g. "app:dot-matrix-logo-animator" or "page:/en-US/apps". */
  source?: unknown;
  ip?: string;
};

const LIST = "apps";
const emailSchema = z.string().trim().toLowerCase().email().max(254);
const sourceSchema = z.string().trim().max(120).regex(/^[\w:/.-]*$/);

export async function handleSubscription(input: SubscribeInput): Promise<SubscribeResult> {
  // Honeypot: pretend success so a bot gets no signal, and store nothing.
  if (typeof input.website === "string" && input.website) return { status: "success" };

  const email = emailSchema.safeParse(input.email);
  if (!email.success) return { status: "error", error: "invalid_email" };

  const verified = await verifyTurnstile(input.turnstileToken, { action: "subscribe", ip: input.ip });
  if (!verified) return { status: "error", error: "verification_failed" };

  const locale = typeof input.locale === "string" && isEnabledLocale(input.locale) ? input.locale : defaultLocale;
  const source = sourceSchema.safeParse(input.source);

  try {
    await saveSubscriber({ email: email.data, locale, source: source.success ? source.data || null : null });
  } catch (error) {
    // A failed save must never look like a success to the visitor.
    console.error("[subscribe] could not save subscriber", error);
    return { status: "error", error: "delivery_failed" };
  }
  return { status: "success" };
}

/**
 * Inserts one sign-up via PostgREST with the service-role key (never sent to
 * the browser). Signing up twice is not an error: the duplicate is ignored.
 * Throws on any other failure.
 */
async function saveSubscriber(row: { email: string; locale: string; source: string | null }): Promise<void> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set");

  const response = await fetch(`${url}/rest/v1/subscribers?on_conflict=email,list`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal,resolution=ignore-duplicates",
    },
    body: JSON.stringify({ ...row, list: LIST }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Supabase insert failed: ${response.status} ${await response.text()}`);
  }
}
