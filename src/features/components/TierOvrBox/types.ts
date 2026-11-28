import type { Tier } from '@/engine/tier-ovr';

export default interface TierOvrBoxProps {
  tier: Tier;
  /** The base OVR. A screen never shows the real OVR (US-14.2). */
  ovr: number;
}
