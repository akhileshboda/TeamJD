// The four service pages as rooms on one path (SERVICE-DETAIL-BRIEF.md), everyday first and the stage
// last, in the same order and tones as the Services page: personal training on ice, online coaching on
// dim ice, posing on graphite, competition preparation on the darkest. Each page alternates between its
// own two tones, so neighbouring acts never share a background. Headlines are code, as on Home; every
// other word comes from the CMS service.
export const ICE = '#dbeaf3'
export const DIM_ICE = '#b8cbd6'
export const GRAPHITE = '#20262a'
export const DARKEST = '#0c0e10'

export const PATH = [
  {
    id: 'personal-training',
    where: 'In person at Form First, Thebarton', // the Services menu's line (from the CMS facts)
    short: 'Personal training',
    tones: [ICE, DIM_ICE],
    proofTone: GRAPHITE,
    inside: 'Inside a session.',
    proof: 'From the studio floor.',
    start: 'Before your first session.',
  },
  {
    id: 'online-coaching',
    where: 'Anywhere, through our coaching app', // the Services menu's line (from the CMS facts)
    short: 'Online coaching',
    tones: [DIM_ICE, ICE],
    proofTone: GRAPHITE,
    inside: 'Inside a week.',
    proof: 'From their check-ins.',
    start: 'Before your first week.',
  },
  {
    id: 'posing-only',
    where: 'Your poses, routine and walk', // the Services menu's line (from the CMS facts)
    short: 'Posing',
    tones: [GRAPHITE, DARKEST],
    proofTone: GRAPHITE,
    inside: 'Inside a posing session.',
    proof: 'On stage.',
    start: 'Before you book.',
  },
  {
    id: 'competition-prep',
    where: 'From first check-in to show day', // the Services menu's line (from the CMS facts)
    short: 'Competition prep',
    tones: [DARKEST, GRAPHITE],
    proofTone: DARKEST,
    inside: 'Show day, and every week before it.',
    proof: 'Their show days.',
    start: 'Before you apply.',
  },
]

export const toneOf = (bg) => (bg === ICE || bg === DIM_ICE ? 'light' : 'dark')
// The room's class, for the few ink and hairline values that change with it (service-detail.css).
const ROOMS = { [ICE]: 'room-ice', [DIM_ICE]: 'room-dim', [GRAPHITE]: 'room-graphite', [DARKEST]: 'room-darkest' }
export const roomOf = (bg) => ROOMS[bg] || ''

export function stepFor(service) {
  return PATH.find((step) => step.id === service?.id) || null
}

// The acts' backgrounds in order. The proof act shows only when the service has results; the last act
// always takes the tone that differs from the act before it.
export function actTones(step, hasProof) {
  const [a, b] = step.tones
  const open = a
  const inside = b
  const proof = hasProof ? step.proofTone : null
  const before = proof || inside
  const start = before === a ? b : a
  return { open, inside, proof, start }
}
