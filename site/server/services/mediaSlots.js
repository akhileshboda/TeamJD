const fs = require('fs/promises');
const path = require('path');

// A "slot" is one place on the public site where Jake can swap the photo or video.
// The site keeps its built-in media as the default for every slot; the dashboard's
// "placements" collection (cmsCollections.js) records what Jake has chosen instead.
// Slot ids are referenced verbatim by client components (see mediaSlots.test.js,
// which checks the two stay in step).

const SEED_SERVICES = path.join(__dirname, '..', 'seed', 'services.json');

// `aspect` is the spot's usual shape on the site (it changes a little between
// phone and desktop). Any photo works: the dashboard shows it cropped to this
// shape and Jake drags it to choose what stays in view. `minWidth` only drives
// a "may look soft" note.
const ANY_PHOTO = 'Any photo works. Drag it to choose what stays in view.';
const PORTRAIT = { hint: ANY_PHOTO, aspect: '3 / 4', minWidth: 1200 };
const LANDSCAPE = { hint: ANY_PHOTO, aspect: '16 / 9', minWidth: 1600 };
const SQUARE = { hint: ANY_PHOTO, aspect: '4 / 5', minWidth: 1000 };
const REEL = { hint: 'Any video works, up to 3 minutes. It plays muted. Drag it to frame it, and choose the part that loops.', aspect: '21 / 7' };

const STATIC_SLOTS = [
  // The four photos in the top-of-page frame, in the order they appear as the visitor scrolls.
  // The built-in ones are real photos of Jake with clients, straight on the R2 public domain.
  ...[
    ['Top photo 1 (first thing visitors see)', 'cms/development/instagram-jake-with-rachelaccadia-2025-12-20-01.webp'],
    ['Top photo 2', 'cms/development/instagram-jake-with-ethan-lifts-2026-10-10-02.webp'],
    ['Top photo 3', 'cms/development/instagram-jake-with-gabidollarfit-2026-10-07-02.webp'],
    ['Top photo 4', 'site-assets/misc/whatsapp-image-2026-06-16-at-12-41-28-1.webp']
  ].map(([label, defaultPath], index) => ({
    id: `home.corner-${index + 1}`, page: 'Home', pagePath: '/', category: 'home', kind: 'image',
    label, defaultPath, ...SQUARE, hint: 'Shown in black and white. A photo of Jake with a client works best.'
  })),
  { id: 'home.about-photo', page: 'Home', pagePath: '/', category: 'home', kind: 'image', label: '“Meet Jake” photo', defaultPath: 'site-assets/gallery/gallery-social-facebook-gym-2019.webp', ...PORTRAIT },
  // About (centred on Jake, 2026-11-29): Jake beside one of his athletes, in act 3.
  { id: 'about.jake-1', page: 'About', pagePath: '/about', category: 'about', kind: 'image', label: 'Jake with one of his athletes', defaultKey: 'jake-stage', ...PORTRAIT },
  // Services page (SERVICES-BRIEF.md): the gym where the path starts, then one photo per service act,
  // all real and none of them the stock photos the service detail pages still default to.
  ...[
    ['Personal training photo', 'site-assets/gallery/gallery-social-facebook-training-detail-2019.webp'],
    ['Online coaching photo', 'cms/production/instagram-everyday-client-wins-09-v2.webp'],
    ['Posing photo', 'cms/production/instagram-client-sezthebezt-2026-10-16-02.webp'],
    ['Competition preparation photo', 'cms/production/instagram-competitor-maxine-state-2025-v2.webp'],
  ].map(([label, defaultPath], index) => ({
    id: `services-page.act-${index + 1}`, page: 'Services', pagePath: '/services', category: 'services', kind: 'image',
    label, defaultPath, ...PORTRAIT, hint: 'Shown in black and white beside the service. A real photo of the service being done works best.'
  })),
  // Results page (RESULTS-BRIEF.md): the two chapter openers. Everything else on the page is the
  // results collection's own photos.
  { id: 'results-page.opening', page: 'Results', pagePath: '/results', category: 'results', kind: 'image', label: 'Opening photo', defaultPath: 'cms/production/instagram-competitor-maxine-state-2025-v2.webp', ...PORTRAIT, hint: 'Shown small in black and white beside the opening. A client off stage works best.' },
  { id: 'results-page.stage', page: 'Results', pagePath: '/results', category: 'results', kind: 'image', label: 'Stage chapter photo', defaultPath: 'cms/production/instagram-client-rachelaccadia-2025-12-20-10.webp', ...PORTRAIT, hint: 'Shown full height in black and white as the lights go down. A client alone on a dark stage works best.' },
  {
    id: 'contact.reel', page: 'Contact', pagePath: '/contact', category: 'video', kind: 'video',
    label: '“In the work” video reel', defaultKey: 'video-contact-athlete-reel-poster', ...REEL
  }
  // Contact's social strip (contact.social-1…7) went with the redesign (CONTACT-BRIEF.md): its photos
  // repeat Home, so the socials are plain links now.
];

// Match the client fallbacks verified on the live site. Result proof may recur within its service.
const SERVICE_PAGE_PHOTOS = {
  'personal-training': {
    banner: 'site-assets/gallery/gallery-social-facebook-training-detail-2019.webp',
    body: 'site-assets/gallery/gallery-social-facebook-training-detail-2019.webp',
  },
  'online-coaching': {
    banner: 'cms/production/instagram-everyday-brooke-5-weeks.webp',
    body: 'cms/production/instagram-everyday-brooke-5-weeks.webp',
  },
  'posing-only': {
    banner: 'cms/production/instagram-client-sezthebezt-2026-10-16-02.webp',
    body: 'cms/production/instagram-client-sezthebezt-2026-10-16-02.webp',
  },
  'competition-prep': {
    banner: 'cms/production/instagram-competitor-maxine-state-2025-v2.webp',
    body: 'cms/production/instagram-competitor-maxine-state-2025-v2.webp',
  }
};

function serviceSlots(service) {
  const base = { page: service.name, pagePath: `/services/${service.slug}`, category: 'services', kind: 'image' };
  const photos = SERVICE_PAGE_PHOTOS[service.id] || {};
  const slot = (key, label, size) => ({
    ...base, id: `services.${service.slug}.${key}`, label, defaultPath: photos[key] || null, defaultKey: null, ...size
  });

  return [
    // Shown on Home's services list, not on this page; Home keeps its own photo until Jake sets one.
    slot('hero', 'Photo on the Home page’s services list', PORTRAIT),
    slot('banner', 'Opening photo (beside the service name)', PORTRAIT),
    slot('body', 'Photo of a session with Jake (full width, under the opening)', LANDSCAPE)
  ];
}

// `services` is the live list from the content store; the seed file stands in
// where there is no store (tests, scripts). Slot ids and defaults come from fields
// the dashboard locks, so both give the same spots.
async function listSlotDefinitions(services) {
  const list = services || JSON.parse(await fs.readFile(SEED_SERVICES, 'utf8'));
  return [...STATIC_SLOTS, ...list.flatMap(serviceSlots)];
}

async function getSlotDefinition(slotId, services) {
  return (await listSlotDefinitions(services)).find((slot) => slot.id === slotId) || null;
}

module.exports = {
  getSlotDefinition,
  listSlotDefinitions
};
