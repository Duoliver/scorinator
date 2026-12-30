import type { ComponentChildren, TargetedMouseEvent } from 'preact';

/** `destructive-outline` is the quiet red button: red text and border, no
 * shadow, for a rare action that asks first, as "Delete team" (Task 167). */
export type ButtonVariant =
  'primary' | 'secondary' | 'destructive' | 'destructive-outline' | 'ghost' | 'outline';
/** `icon` is a square button with a glyph and no visible text (Task 111), as
 * the handoff row buttons ✎, ⇄, and ✕. `icon-sm` is a smaller square, as the
 * handoff ⋮ of a group row (Task 178). */
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm';

/** The ref of a `Button`, for a caller that moves the focus to it (Task
 * 280). A button has no value, so it has no `FieldHandle`. */
export interface ButtonHandle {
  focus: () => void;
}

interface ButtonBaseProps {
  children: ComponentChildren;
  variant?: ButtonVariant;
  disabled?: boolean;
  /** With `disabled`, the button stays a Tab stop and gets hover, marked
   * `aria-disabled`, and a click does nothing. A `Tooltip` on it then still
   * shows, for example the reason it is off (Task 111, US-09.5). */
  focusableWhenDisabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  /** Renders as an `<a href>` instead of a `<button>`, sharing the same
   * variant/size CSS — for an action that is really a link to another
   * screen (see `AppShell`'s own nav links) rather than an in-place
   * action. `disabled` has no effect in this mode: an `<a>` has no native
   * disabled state, and no current caller needs one. */
  href?: string;
  /** The id of the element that describes the button, for example a
   * `Tooltip` (Task 111). */
  'aria-describedby'?: string;
  /** For a button that opens a menu or a panel (Tasks 127, 268). */
  'aria-haspopup'?: 'menu' | 'dialog';
  /** Whether the menu or the panel of the button is open (Task 127). */
  'aria-expanded'?: boolean;
  onClick?: (event: TargetedMouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
}

/** A button with visible text. `aria-label` replaces that text for
 * assistive technology, for a symbol such as `«`, so it names the action in
 * full. */
interface TextButtonProps extends ButtonBaseProps {
  size?: Exclude<ButtonSize, 'icon' | 'icon-sm'>;
  'aria-label'?: string;
  fill?: never;
}

/** An icon button has no visible text, so it must have an `aria-label`. */
interface IconButtonProps extends ButtonBaseProps {
  size: 'icon' | 'icon-sm';
  'aria-label': string;
  /** Makes the button fill its container, for a button in the `trailing`
   * slot of an `Input`, as the slug regenerate (Task 169). */
  fill?: boolean;
}

type ButtonProps = TextButtonProps | IconButtonProps;
export default ButtonProps;
