import { forwardRef } from 'preact/compat';
import { useImperativeHandle, useRef } from 'preact/hooks';
import type { TargetedMouseEvent } from 'preact';
import type ButtonProps from './types';
import type { ButtonHandle, ButtonVariant, ButtonSize } from './types';
import styles from './Button.module.css';

export type { ButtonHandle, ButtonProps, ButtonVariant, ButtonSize };

export const Button = forwardRef<ButtonHandle, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      disabled = false,
      focusableWhenDisabled = false,
      fill = false,
      type = 'button',
      href,
      'aria-label': ariaLabel,
      'aria-describedby': ariaDescribedBy,
      'aria-haspopup': ariaHasPopup,
      'aria-expanded': ariaExpanded,
      onClick,
    },
    ref
  ) => {
    const element = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
    useImperativeHandle(
      ref,
      () => ({ focus: (): void => element.current?.focus() }),
      []
    );
    const className = `${styles.button} ${styles[variant]} ${styles[size]}${
      fill ? ` ${styles.fill}` : ''
    }`;

    if (href) {
      return (
        <a
          ref={element}
          href={href}
          class={className}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          onClick={onClick}
        >
          {children}
        </a>
      );
    }

    // A disabled button that stays focusable keeps no native `disabled`, so
    // the click is dropped here instead.
    const softDisabled = disabled && focusableWhenDisabled;
    const handleClick = (
      event: TargetedMouseEvent<HTMLButtonElement | HTMLAnchorElement>
    ): void => {
      if (softDisabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };

    return (
      <button
        ref={element}
        type={type}
        disabled={disabled && !focusableWhenDisabled}
        aria-disabled={softDisabled ? 'true' : undefined}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-haspopup={ariaHasPopup}
        aria-expanded={ariaExpanded}
        onClick={handleClick}
        class={className}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
