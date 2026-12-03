// The <mellon-mascot> web component, loaded by ChatWidget from Cloudflare Pages
// (https://mellon-mascot.pages.dev/mellon-mascot.js, built in the Mellon branding
// project's Mascot/export/dist). Typed here for the parts the site may use.
import type { DetailedHTMLProps, HTMLAttributes } from "react";

export type MellonMascotAnimation = "bounce" | "giggle" | "jumpSpin" | "rollLeft" | "rollRight";

export type MellonMascotEmoji = "heart_suit" | "two_hearts" | "musical_notes" | "christmas_tree";

export interface MellonMascotElement extends HTMLElement {
  play(animation: MellonMascotAnimation): void;
  setMood(mood: string): void;
  setShape(shape: string): void;
  /** Shows for ~8 s, or until hideEmoji() with { stay: true }. */
  showEmoji(emoji: MellonMascotEmoji, options?: { stay?: boolean }): void;
  hideEmoji(emoji: MellonMascotEmoji): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "mellon-mascot": MellonMascotElement;
  }
  namespace JSX {
    interface IntrinsicElements {
      "mellon-mascot": DetailedHTMLProps<HTMLAttributes<MellonMascotElement>, MellonMascotElement> & {
        size?: string | number;
        width?: string | number;
        height?: string | number;
        position?: "bottom-right" | "bottom-left" | "top-right" | "top-left" | "inline";
        offset?: string;
        "z-index"?: string | number;
        shape?: "circle" | "square" | "pill" | "triangle" | "flower" | "hexagon";
        "shape-hold"?: string | number;
        "idle-delay"?: string | number;
        "move-gap"?: string | number;
        blur?: string | number;
        "no-blur"?: boolean | "";
        "no-follow"?: boolean | "";
        "no-moves"?: boolean | "";
        "no-shape-loop"?: boolean | "";
        "no-color-cycle"?: boolean | "";
        /** Comma-separated emoji to keep showing; turns the automatic ones off. */
        emoji?: string;
        "emoji-gap"?: string | number;
        "no-emoji"?: boolean | "";
      };
    }
  }
}
