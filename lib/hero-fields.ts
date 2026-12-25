import {
  HERO_DIORAMAS,
  HERO_DIORAMA_ASPECT,
  type HeroDioramaDefinition,
  type HeroFieldId,
} from './hero-diorama-assets.ts';

export type { HeroFieldId, HeroDioramaDefinition as HeroFieldDefinition };

export const HERO_FIELD_ASPECT = HERO_DIORAMA_ASPECT;

export const HERO_FIELDS: readonly HeroDioramaDefinition[] = HERO_DIORAMAS;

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
