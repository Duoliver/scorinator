export default interface TeamLabelProps {
  name: string;
  /** The Location of the Blueprint (US-09.3). `''` shows the name alone. */
  location: string;
  /** Puts the Location on the same line as the name, after a `1ch` gap, as
   * the Review list does (Task 120 review). Off: the Location goes below. */
  inline?: boolean;
  /** Makes the name a button that calls it (US-14.2: a team name opens the
   * team modal). Absent: plain text. */
  onClick?: () => void;
}
