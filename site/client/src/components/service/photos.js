// The built-in photo for each service page spot (server/services/mediaSlots.js, services.<slug>.*),
// shown until Jake replaces it in the dashboard. Only the photos SERVICE-DETAIL-BRIEF.md gives these
// pages, so none repeats another page. Personal training and online coaching have no free real photo,
// so their pages are type-led until Jake adds one. The slot test keeps this list and the slots in step.
const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')
const ig = (name) => `${R2}/cms/development/instagram-client-${name}.webp`

export const SERVICE_PHOTOS = {
  'posing-only': {
    banner: { src: ig('sezthebezt-2026-10-08-01'), alt: 'Sarah smiling through her front pose on stage at ICN South Australia', pos: '50% 28%' },
    body: { src: ig('gabidollarfit-2026-10-07-06'), alt: 'Gabi turning into a side pose on stage, one hand on her hip', pos: '50% 30%' },
    'gallery-1': { src: ig('sezthebezt-2026-10-08-02'), alt: 'Sarah holding her back pose on stage', pos: '50% 35%' },
    'gallery-2': { src: ig('gabidollarfit-2026-10-07-01'), alt: 'Gabi in a front pose under the stage lights', pos: '50% 35%' },
    'gallery-3': { src: ig('sezthebezt-2026-10-08-05'), alt: 'Sarah in a rear pose, arms raised, at ICN South Australia', pos: '50% 30%' },
  },
  'competition-prep': {
    banner: { src: ig('ethan-lifts-2026-10-04-01'), alt: 'Ethan flexing on stage at ICN South Australia with his medal on', pos: '45% 22%' },
    body: { src: ig('teamjd-2025-09-25-02'), alt: 'Two bodybuilders posing side by side on stage', pos: '60% 40%' },
    'gallery-1': { src: ig('teamjd-2025-06-28-05'), alt: 'An athlete in a purple suit holding a front pose at ICN Nationals', pos: '50% 30%' },
    'gallery-2': { src: ig('ethan-lifts-2026-10-04-02'), alt: 'Ethan backstage holding up his medals', pos: '50% 30%' },
    'gallery-3': { src: ig('teamjd-2025-06-28-07'), alt: 'An athlete in a pink suit posing on stage at ICN Nationals', pos: '50% 30%' },
  },
}

export const GALLERY = ['gallery-1', 'gallery-2', 'gallery-3']

// A spot's photo: what Jake published for it, otherwise the built-in one. `null` when the spot has
// neither, so the act goes type-only.
export function spotPhoto(media, service, key) {
  const builtIn = SERVICE_PHOTOS[service.id]?.[key]
  const photo = media(`services.${service.slug}.${key}`, builtIn?.src || '', builtIn?.alt || service.name)
  if (!photo.replaced && !builtIn) return null
  return { ...photo, pos: builtIn?.pos }
}
