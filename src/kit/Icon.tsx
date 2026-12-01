import { icons, type IconName } from "../generated/icons";

export type { IconName };

export interface IconProps {
  /** File stem of the icon in `otty/assets/svg`, e.g. "mode-terminal". */
  name: IconName;
  /** Width and height in CSS pixels, or any CSS length. Defaults to 16. */
  size?: number | string;
  /** Accessible name. Without it the icon is decorative and hidden from assistive technology. */
  label?: string;
  /** Paints the icon in this CSS color (`glyph::tinted`); currentColor without it. */
  color?: string;
  className?: string;
}

/** An OTTY icon from `assets/svg`, drawn in `currentColor`. */
export function Icon({ name, size = 16, label, color, className }: IconProps) {
  const icon = icons[name];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={icon.viewBox}
      width={size}
      height={size}
      className={className}
      style={color ? { color } : undefined}
      focusable="false"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-icon={name}
      // The markup is generated at build time from the otty checkout, not from user input.
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}

export default Icon;
