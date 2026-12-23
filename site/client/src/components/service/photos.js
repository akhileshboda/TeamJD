// The built-in photo for each service page spot (server/services/mediaSlots.js, services.<slug>.*),
// shown until Jake replaces it in the dashboard. Only the photos SERVICE-DETAIL-BRIEF.md gives these
// pages, so none repeats another page. The slot test keeps this list and the slots in step.
const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// Exact real photos visibly displayed on live public pages, verified 18 December 2026.
// Result proof may recur on the corresponding service page; venue photos do not claim to show clients.
const pt = { src: `${R2}/site-assets/gallery/gallery-social-facebook-training-detail-2019.webp`, alt: 'Side profile of Jake in a gym', pos: '50% 50%', fit: 'contain' }
const online = { src: `${R2}/cms/production/instagram-everyday-brooke-5-weeks.webp`, alt: 'Brooke at the beach and in the gym, captioned five weeks down', pos: '50% 50%', fit: 'contain' }
const posing = { src: `${R2}/cms/production/instagram-client-sezthebezt-2026-10-16-02.webp`, alt: 'Sarah posing on stage in a blue one-piece', pos: '50% 30%' }
const comp = { src: `${R2}/cms/production/instagram-competitor-maxine-state-2025-v2.webp`, alt: 'Maxine on stage with her title', pos: '50% 30%' }
export const SERVICE_PHOTOS = {
  'personal-training': { banner: pt, body: pt },
  'online-coaching': { banner: online, body: online },
  'posing-only': { banner: posing, body: posing },
  'competition-prep': { banner: comp, body: comp },
}
export const SERVICE_STILLS = {
  'personal-training': { start: pt },
  'online-coaching': { start: online },
  'posing-only': { start: posing },
  'competition-prep': { start: { ...comp, pos: '50% 0%' } },
}

// A spot's photo: what Jake published for it, otherwise the built-in one. `null` when the spot has
// neither, so the act goes type-only.
export function spotPhoto(media, service, key) {
  const builtIn = SERVICE_PHOTOS[service.id]?.[key] || SERVICE_STILLS[service.id]?.[key]
  const photo = media(`services.${service.slug}.${key}`, builtIn?.src || '', builtIn?.alt || service.name)
  if (!photo.replaced && !builtIn) return null
  return { ...photo, pos: builtIn?.pos, fit: photo.replaced ? undefined : builtIn?.fit }
}

// The booking act's still (not a dashboard spot).
export const startStill = (service) => SERVICE_STILLS[service.id]?.start || null
