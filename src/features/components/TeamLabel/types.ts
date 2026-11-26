export default interface TeamLabelProps {
  name: string;
  /** The Location of the Blueprint (US-09.3). `''` shows the name alone. */
  location: string;
  /** Puts the Location on the same line as the name, after a `1ch` gap, as
   * the Review list does (Task 120 review). Off: the Location goes below. */
  inline?: boolean;
  /** Makes the name a button that calls it, as the Season "Teams" tab and
   * the League Detail draw cards do to open the team modal (Task 230).
   * Absent: plain text. */
  onClick?: () => void;
}
