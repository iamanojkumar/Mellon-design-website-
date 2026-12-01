import { clientIp } from "@/lib/turnstile";
import { handleSubscription } from "@/lib/subscribers";

/**
 * POST /api/subscribe: sign-ups from the subscribe form inside a static app
 * (public/apps/{slug}/subscribe.js), which can't call a server action. Same
 * pipeline as the SubscribeForm component (lib/subscribers.ts). Accepts only
 * same-origin JSON requests from this site.
 */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    return Response.json({ status: "error", error: "forbidden" }, { status: 403 });
  }

  const text = await request.text();
  if (text.length > 4096) {
    return Response.json({ status: "error", error: "invalid_email" }, { status: 413 });
  }
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ status: "error", error: "invalid_email" }, { status: 400 });
  }

  const result = await handleSubscription({
    email: body.email,
    website: body.website,
    turnstileToken: body.token,
    locale: body.locale,
    source: body.source,
    ip: clientIp(request.headers),
  });
  const status = result.status === "success" ? 200 : result.error === "delivery_failed" ? 502 : 400;
  return Response.json(result, { status, headers: { "Cache-Control": "no-store" } });
}
