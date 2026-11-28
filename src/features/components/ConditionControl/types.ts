import type { ConditionLevel } from '@/engine/tier-ovr';

export default interface ConditionControlProps {
  /** The name of the radio group, such as "Condition of Porto Velho SC". */
  label: string;
  /** The level that is selected on mount. The control owns the value
   * after that, as `SegmentedControl` does. */
  defaultLevel: ConditionLevel;
  /** The level of the store, for a control that applies a change at once.
   * A change from outside, as from the team modal, moves the control to
   * it, and the control keeps the focus (Task 231). */
  level?: ConditionLevel;
  onChange?: (level: ConditionLevel) => void;
  /** Hides "Crisis" and "Peak", as below a playoff team field (Task 223). */
  hideEnds?: boolean;
  disabled?: boolean;
}
