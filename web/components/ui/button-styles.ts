import { cx } from '../../lib/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'default' | 'compact';

// doc 09 §5 — Buttons. Sentence case is a content rule (not enforced by
// CSS): never pass an UPPERCASE label.
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-strong',
  secondary:
    'bg-transparent border border-border text-foreground hover:bg-secondary',
  danger: 'bg-status-overdue text-primary-foreground',
  ghost: 'bg-transparent text-primary-strong hover:bg-secondary',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: 'h-control px-4',
  compact: 'h-control-compact px-4',
};

// Shared with anywhere a link needs to look like a button (nav CTAs, etc.)
// — a native <a> can't be nested inside a <button>, so those spots style a
// <Link> directly with these same classes rather than reusing <Button>.
export function buttonClassNames(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'default',
  className?: string,
): string {
  return cx(
    'inline-flex items-center justify-center rounded-sm font-body text-body font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  );
}
