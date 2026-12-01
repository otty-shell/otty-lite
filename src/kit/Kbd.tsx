import "./kit.css";

export interface KbdProps {
  /** Shortcut text as the app writes it, e.g. "Ctrl Shift K". */
  label: string;
}

/** `Kbd` (kbd.rs): a shortcut hint, mono 10.5/14, text-muted on surface-raised. */
export function Kbd({ label }: KbdProps) {
  return <kbd className="otl-kbd">{label}</kbd>;
}
