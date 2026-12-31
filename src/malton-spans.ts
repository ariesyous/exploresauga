import type { Bridge } from './bridges.ts'
import { gradedCrossings, type Survey } from './graded-crossings.ts'
import sections from './malton-crossings.json' with { type: 'json' }

export function maltonCrossings(Span: typeof Bridge) {
  return gradedCrossings(Span, sections as Survey[])
}
