import type { ReactNode } from "react";
import styles from "@/components/apps/Apps.module.css";

/**
 * Chrome-free pages: an app running full screen (/{locale}/apps/{slug}/editor).
 * No site header, footer or chat widget; the route group adds nothing to the
 * URL. The locale layout above still provides fonts, head tags and the consent
 * banner.
 */
export default function FullscreenLayout({ children }: { children: ReactNode }) {
  return <main className={styles.fullscreen}>{children}</main>;
}
