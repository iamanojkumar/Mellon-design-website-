// The <mellon-mascot> web component (public/brand/mascot/mellon-mascot.js, built
// in the Mellon branding project). Only the parts the chat launcher uses.
import type { DetailedHTMLProps, HTMLAttributes } from "react";

export type MellonMascotAnimation =
  | "bounce"
  | "giggle"
  | "jumpSpin"
  | "rollLeft"
  | "rollRight"
  | "bendLeft"
  | "bendRight";

export interface MellonMascotElement extends HTMLElement {
  play(animation: MellonMascotAnimation): void;
  setMood(mood: string): void;
  setShape(shape: string): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "mellon-mascot": MellonMascotElement;
  }
  namespace JSX {
    interface IntrinsicElements {
      "mellon-mascot": DetailedHTMLProps<HTMLAttributes<MellonMascotElement>, MellonMascotElement> & {
        size?: string | number;
        position?: "bottom-right" | "bottom-left" | "top-right" | "top-left" | "inline";
        "z-index"?: string | number;
        "no-follow"?: boolean | "";
        "no-moves"?: boolean | "";
        "no-shape-loop"?: boolean | "";
        "no-color-cycle"?: boolean | "";
      };
    }
  }
}
