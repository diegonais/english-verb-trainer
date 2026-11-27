import rawVerbs from '../data/verbs.json'
import type { Verb, VerbType } from '../types/verb'

/** Literal dataset from the class PDF. Integrity is guarded by verbs.test.ts. */
export const verbs: readonly Verb[] = rawVerbs as Verb[]

export function getVerbsByType(type: VerbType, source: readonly Verb[] = verbs): Verb[] {
  return source.filter((verb) => verb.type === type)
}
