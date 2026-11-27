import type { Verb, VerbType } from '../types/verb'

export function selectVerbs(
  source: readonly Verb[],
  filter: VerbType | 'mixed',
  count: number,
  random: () => number = Math.random,
): Verb[] {
  const pool = source.filter((verb) => filter === 'mixed' || verb.type === filter)
  for (let index = pool.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1))
    ;[pool[index], pool[target]] = [pool[target], pool[index]]
  }
  return pool.slice(0, Math.max(0, count))
}
