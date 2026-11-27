export type VerbType = 'regular' | 'irregular'

/** Pronunciation of the -ed ending, as classified in the class PDF (regular verbs only). */
export type EdSound = '/Id/' | '/t/' | '/d/'

/**
 * One record of the class PDF, kept literally (see AGENTS.md §5).
 * Array fields hold every valid variant listed in the PDF.
 */
export interface Verb {
  id: number
  type: VerbType
  baseForm: string
  simplePast: string[]
  pastParticiple: string[]
  translations: string[]
  edSound: EdSound | null
  sourcePage: number
}
