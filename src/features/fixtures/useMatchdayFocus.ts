import type { RefObject, TargetedKeyboardEvent } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import type { ButtonHandle } from '@/design-system';
import type { MatchdayFocus } from './types';

/** Moves the focus between "Scorinate matchday" and "Current matchday", so
 * the user plays many matchdays with Enter only (Task 280). */
export function useMatchdayFocus(): MatchdayFocus {
  const currentButton = useRef<ButtonHandle>(null);
  const scorinateButton = useRef<ButtonHandle>(null);
  const nextFocus = useRef<RefObject<ButtonHandle> | null>(null);

  // The button to focus is still off during the click. It is on after the
  // render that the click causes, so the focus waits for that render. After
  // the last matchday there is no "Current matchday" button, and the focus
  // goes nowhere.
  useLayoutEffect(() => {
    nextFocus.current?.current?.focus();
    nextFocus.current = null;
  });

  return {
    currentButton,
    scorinateButton,
    focusCurrent: (): void => {
      nextFocus.current = currentButton;
    },
    focusScorinate: (): void => {
      nextFocus.current = scorinateButton;
    },
    // A held Enter key clicks again and again, and would play the whole
    // phase in a moment.
    stopHeldEnter: (event: TargetedKeyboardEvent<HTMLElement>): void => {
      if (event.key === 'Enter' && event.repeat) event.preventDefault();
    },
  };
}
