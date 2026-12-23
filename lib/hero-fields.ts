import {
  BADMINTON_FIELD_ASPECT,
  BADMINTON_FIELD_B64,
} from './hero-badminton-field';
import { CODING_FIELD_B64 } from './hero-coding-field';
import { COFFEE_FIELD_B64 } from './hero-coffee-field';
import { CYCLING_FIELD_B64 } from './hero-cycling-field';
import {
  createEncodedFieldSampler,
  type HeroFieldId,
  type HeroFieldSample,
} from './hero-field-codec';

export type { HeroFieldId };
export {
  createPoseGridBuffers,
  evaluateHeroPoseGrid,
  invalidateHeroMotionCache,
  retoneHeroMotionCache,
  type GridGeometry,
  type PoseGridBuffers,
} from './hero-field-motion';

export interface HeroFieldDefinition {
  id: HeroFieldId;
  sample: (u: number, v: number) => HeroFieldSample;
}

export const HERO_FIELD_ASPECT = BADMINTON_FIELD_ASPECT;

export const HERO_FIELDS: readonly HeroFieldDefinition[] = [
  { id: 'badminton', sample: createEncodedFieldSampler(BADMINTON_FIELD_B64) },
  { id: 'coding', sample: createEncodedFieldSampler(CODING_FIELD_B64) },
  { id: 'cycling', sample: createEncodedFieldSampler(CYCLING_FIELD_B64) },
  { id: 'coffee', sample: createEncodedFieldSampler(COFFEE_FIELD_B64) },
] as const;

function shuffleInPlace(arr: number[], rng: () => number): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
}

/**
 * Pure shuffle-bag selector guaranteeing consecutive clicks never repeat
 * and that on initial mount (currentIndex = 0, bag = []) all 4 poses appear
 * within the first 3 switches. Never mutates the caller's bag array.
 */
export function pickNextHeroField(
  currentIndex: number,
  bag: readonly number[],
  count: number,
  rng: () => number = Math.random
): { nextIndex: number; nextBag: number[] } {
  if (count <= 1) {
    return { nextIndex: 0, nextBag: [] };
  }

  let nextBag = bag.slice();
  if (nextBag.length === 0) {
    for (let i = 0; i < count; i++) {
      if (i !== currentIndex) nextBag.push(i);
    }
    shuffleInPlace(nextBag, rng);
  }

  let nextIndex = nextBag.pop()!;
  if (nextIndex === currentIndex) {
    const altPos = nextBag.findIndex((idx) => idx !== currentIndex);
    if (altPos >= 0) {
      const alt = nextBag[altPos];
      nextBag[altPos] = nextIndex;
      nextIndex = alt;
    } else {
      nextBag = [];
      for (let i = 0; i < count; i++) {
        if (i !== currentIndex) nextBag.push(i);
      }
      shuffleInPlace(nextBag, rng);
      nextIndex = nextBag.pop()!;
    }
  }

  return { nextIndex, nextBag };
}
