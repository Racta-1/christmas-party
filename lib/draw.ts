import { randomInt } from "node:crypto";

/**
 * Pairs every person with someone else to buy a gift for.
 * Nobody gets themselves and everybody is picked exactly once:
 * the list is shuffled and each person gives to the next one in the circle.
 */
export function makeDraw(
  ids: string[],
  rand: (max: number) => number = randomInt,
): Record<string, string> {
  const unique = [...new Set(ids)];
  if (unique.length < 2) return {};
  for (let i = unique.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }
  const pairs: Record<string, string> = {};
  unique.forEach((giver, i) => {
    pairs[giver] = unique[(i + 1) % unique.length];
  });
  return pairs;
}
