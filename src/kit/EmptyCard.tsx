import type { ReactNode } from "react";
import { Glyph, type KitIcon } from "./Glyph";
import "./kit.css";

export interface EmptyCardProps {
  title: string;
  description: string;
  /** The logo, in the 72 x 52 slot (`EMPTY_LOGO_WIDTH` x `EMPTY_LOGO_HEIGHT`); the card never recolors it. */
  logo: ReactNode;
  /** The actions under the description, such as ActionTiles. */
  children?: ReactNode;
}

/**
 * `EmptyCard` (empty_card.rs): the start card shown when nothing is open, a
 * column 460px wide (`size::EMPTY_CARD`): the logo slot, the title (TITLE
 * 20/28 semibold, text-strong) with the description (BODY 13/20,
 * text-muted) 4 under it, and the actions 6 apart; the three 16 apart. It
 * only draws itself: on screen a `ScreenArea` centers it.
 */
export function EmptyCard({ title, description, logo, children }: EmptyCardProps) {
  return (
    <div className="otl-empty-card">
      <div className="otl-empty-card__logo">{logo}</div>
      <div className="otl-empty-card__heading">
        <span className="otl-empty-card__title">{title}</span>
        <span className="otl-empty-card__description">{description}</span>
      </div>
      <div className="otl-empty-card__actions">{children}</div>
    </div>
  );
}

export interface MutedLogoProps {
  /** A one-color icon, such as the icon of a mode. */
  icon: KitIcon;
}

/** `empty_card::muted_logo` (empty_card.rs): a one-color icon in text-muted that fills the logo slot of an EmptyCard. */
export function MutedLogo({ icon }: MutedLogoProps) {
  return <Glyph name={icon} size={52} className="otl-empty-card__muted-logo" />;
}
