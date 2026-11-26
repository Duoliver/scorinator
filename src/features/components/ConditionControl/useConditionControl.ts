import type { RefObject } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import type { FieldHandle } from '@/design-system';
import type { ConditionLevel } from '@/engine/tier-ovr';

/** Moves the control to `level` when the level changes from outside. A
 * remount would do it too, but it drops the focus of a keyboard user, so
 * the arrow keys stop after one step (Task 231). `setValue` calls no
 * `onChange`. A layout effect, so the old level never shows for one
 * frame. */
export function useConditionControl(
  level: ConditionLevel | undefined
): RefObject<FieldHandle<ConditionLevel>> {
  const ref = useRef<FieldHandle<ConditionLevel>>(null);
  useLayoutEffect(() => {
    const handle = ref.current;
    if (level !== undefined && handle && handle.getValue() !== level) {
      handle.setValue(level);
    }
  }, [level]);
  return ref;
}
