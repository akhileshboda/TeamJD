// Balanced rows for a results chapter. Every photo keeps its own shape; the library is split, in
// order, into rows that each fill the width exactly (a linear partition on the photos' shapes), so no
// row ends in a lone small tile with empty space beside it. Returns each item's width in px.
const clamp = (min, v, max) => Math.min(max, Math.max(min, v))

// the target row height and the column gap, matching results*.css at each width
export function rowSpec(viewport, stage) {
  if (viewport < 761) return { height: stage ? clamp(150, viewport * 0.44, 230) : clamp(130, viewport * 0.38, 200), gap: 16 }
  if (viewport < 1025) return { height: stage ? clamp(230, viewport * 0.31, 300) : clamp(200, viewport * 0.27, 260), gap: 24 }
  return { height: stage ? clamp(300, viewport * 0.29, 440) : clamp(260, viewport * 0.25, 380), gap: 32 }
}

// Split `ratios` (width / height) into `k` consecutive rows whose summed ratios are as even as possible.
function partition(ratios, k) {
  const n = ratios.length
  const prefix = [0]
  for (const r of ratios) prefix.push(prefix[prefix.length - 1] + r)
  const sum = (i, j) => prefix[j] - prefix[i]
  const ideal = prefix[n] / k
  const cost = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(Infinity))
  const cut = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(0))
  cost[0][0] = 0
  for (let rows = 1; rows <= k; rows++) {
    for (let j = rows; j <= n; j++) {
      for (let i = rows - 1; i < j; i++) {
        const c = cost[rows - 1][i] + (sum(i, j) - ideal) ** 2
        if (c < cost[rows][j]) { cost[rows][j] = c; cut[rows][j] = i }
      }
    }
  }
  const bounds = []
  for (let rows = k, j = n; rows > 0; rows--) { const i = cut[rows][j]; bounds.unshift([i, j]); j = i }
  return bounds
}

export function balancedWidths(ratios, width, { height, gap }) {
  const n = ratios.length
  if (!n || width <= 0) return []
  const total = ratios.reduce((a, b) => a + b, 0)
  // as many rows as the target height asks for, never fewer photos per row on average than one
  const k = clamp(1, Math.round((total * height + gap * (n - 1)) / width), n)
  const widths = new Array(n)
  for (const [i, j] of partition(ratios, k)) {
    const rowSum = ratios.slice(i, j).reduce((a, b) => a + b, 0)
    const free = width - gap * (j - i - 1)
    // a short last row (say, one photo) keeps the target height rather than blowing up to fill the line
    const scale = Math.min(free / rowSum, height * 1.35)
    for (let x = i; x < j; x++) widths[x] = Math.floor(ratios[x] * scale)
  }
  return widths
}
