import { describe, expect, it } from 'vitest'
import { balancedWidths, rowSpec } from './balancedRows'

describe('balancedWidths', () => {
  it('fills every row and never leaves a lone tile on the last row', () => {
    const ratios = [0.8, 1.2, 0.56, 1.5, 0.8, 0.8, 1.4, 0.75, 0.8, 1, 0.6, 0.8]
    const spec = rowSpec(1440, false)
    const width = 1360
    const widths = balancedWidths(ratios, width, spec)
    expect(widths).toHaveLength(ratios.length)
    // walk the rows as the browser wraps them
    const rows = []
    let row = []; let used = 0
    widths.forEach((w) => {
      const next = used + (row.length ? spec.gap : 0) + w
      if (row.length && next > width) { rows.push(row); row = []; used = 0 }
      used += (row.length ? spec.gap : 0) + w; row.push(w)
    })
    rows.push(row)
    expect(rows.length).toBeGreaterThan(1)
    for (const r of rows) {
      const filled = r.reduce((a, b) => a + b, 0) + spec.gap * (r.length - 1)
      expect(filled).toBeGreaterThan(width - r.length - 1)
      expect(r.length).toBeGreaterThan(1)
    }
  })
})
