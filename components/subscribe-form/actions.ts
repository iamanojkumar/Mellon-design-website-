"use server";

import { headers } from "next/headers";
import { clientIp } from "@/lib/turnstile";
import { handleSubscription, type SubscribeResult } from "@/lib/subscribers";

export type SubscribeFormState = { status: "idle" } | SubscribeResult;

export async function submitSubscribeForm(
  _prevState: SubscribeFormState,
  formData: FormData,
): Promise<SubscribeFormState> {
  return handleSubscription({
    email: formData.get("email"),
    website: formData.get("website"),
    turnstileToken: formData.get("cf-turnstile-response"),
    locale: formData.get("locale"),
    source: formData.get("source"),
    ip: clientIp(await headers()),
  });
}
