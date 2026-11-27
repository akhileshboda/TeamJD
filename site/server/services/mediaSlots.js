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

const CONTACT_SOCIAL = [
  ['Stage work', 'gallery-social-facebook-stage-2022'],
  ['Editorial physique', 'gallery-social-facebook-editorial-2022'],
  ['Competition day', 'gallery-social-facebook-coaching-2020'],
  ['Training detail', 'gallery-social-facebook-training-detail-2019'],
  ['Studio portrait', 'gallery-social-facebook-studio-portrait-2019'],
  ['In the gym', 'gallery-social-facebook-gym-2019'],
  ['Training progress', 'gallery-jake-training-facebook-2019']
];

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
  { id: 'home.about-photo', page: 'Home', pagePath: '/', category: 'home', kind: 'image', label: '“Meet Jake” photo', defaultPath: 'cms/development/instagram-jake-teamjd-2025-09-25-01.webp', ...PORTRAIT },
  // About (ABOUT-BRIEF.md §5c): Jake in act 2, then one photo per result in act 3, each a different
  // photo of that client from the one their result card uses, so nothing repeats Home.
  { id: 'about.jake-1', page: 'About', pagePath: '/about', category: 'about', kind: 'image', label: 'Jake with one of his athletes', defaultKey: 'jake-stage', ...PORTRAIT },
  ...[
    ['Result photo: Rachel', 'cms/development/instagram-client-rachelaccadia-2025-12-20-02.webp'],
    ['Result photo: Gabi', 'cms/development/instagram-client-gabidollar-2026-10-16-01.webp'],
    ['Result photo: Ben', 'cms/development/instagram-client-its-bmitch-2026-10-19-03.webp'],
    ['Result photo: Ethan', 'cms/development/instagram-client-ethan-lifts-2026-10-04-03.webp'],
    ['Result photo: ICN Nationals 2025', 'cms/development/instagram-client-teamjd-2025-06-28-02.webp'],
  ].map(([label, defaultPath], index) => ({
    id: `about.result-${index + 1}`, page: 'About', pagePath: '/about', category: 'about', kind: 'image',
    label, defaultPath, ...PORTRAIT, hint: 'Shown in black and white beside the result. A stage photo of the client works best.'
  })),
  // Services page (SERVICES-BRIEF.md): the gym where the path starts, then one photo per service act,
  // all real and none of them the stock photos the service detail pages still default to.
  { id: 'services-page.start', page: 'Services', pagePath: '/services', category: 'services', kind: 'image', label: 'Where the path starts (opening)', defaultKey: 'form-first-thebarton-strength-space', ...LANDSCAPE },
  ...[
    ['Personal training photo', 'site-assets/misc/form-first-thebarton-machine-floor.webp'],
    ['Online coaching photo', 'cms/development/instagram-everyday-client-wins-09-v2.webp'],
    ['Posing photo', 'cms/development/instagram-client-sezthebezt-2026-10-08-04.webp'],
    ['Competition preparation photo', 'cms/development/instagram-client-teamjd-2025-06-28-04.webp'],
  ].map(([label, defaultPath], index) => ({
    id: `services-page.act-${index + 1}`, page: 'Services', pagePath: '/services', category: 'services', kind: 'image',
    label, defaultPath, ...PORTRAIT, hint: 'Shown in black and white beside the service. A real photo of the service being done works best.'
  })),
  // Results page (RESULTS-BRIEF.md): the two chapter openers. Everything else on the page is the
  // results collection's own photos.
  { id: 'results-page.opening', page: 'Results', pagePath: '/results', category: 'results', kind: 'image', label: 'Opening photo', defaultPath: 'cms/development/instagram-client-gabidollar-2026-10-16-06.webp', ...PORTRAIT, hint: 'Shown small in black and white beside the opening. A client off stage works best.' },
  { id: 'results-page.stage', page: 'Results', pagePath: '/results', category: 'results', kind: 'image', label: 'Stage chapter photo', defaultPath: 'cms/development/instagram-client-rachelaccadia-2025-12-20-05.webp', ...PORTRAIT, hint: 'Shown full height in black and white as the lights go down. A client alone on a dark stage works best.' },
  {
    id: 'contact.reel', page: 'Contact', pagePath: '/contact', category: 'video', kind: 'video',
    label: '“In the work” video reel', defaultKey: 'video-contact-athlete-reel-poster', ...REEL
  },
  ...CONTACT_SOCIAL.map(([label, defaultKey], index) => ({
    id: `contact.social-${index + 1}`, page: 'Contact', pagePath: '/contact', category: 'gallery', kind: 'image',
    label: `Social strip: ${label}`, defaultKey, ...SQUARE
  }))
];

// The service pages (SERVICE-DETAIL-BRIEF.md) use only real photos no other page shows: stage photos
// for posing and competition prep, none yet for personal training and online coaching, whose pages
// are type-led until Jake adds one. The stock photos these spots used to default to are gone. The
// client keeps the same list (client/src/components/service/photos.js); the slot test checks both.
const ig = (name) => `cms/development/instagram-client-${name}.webp`;
const SERVICE_PAGE_PHOTOS = {
  'posing-only': {
    banner: ig('sezthebezt-2026-10-08-01'),
    body: ig('gabidollarfit-2026-10-07-06'),
    'gallery-1': ig('sezthebezt-2026-10-08-02'),
    'gallery-2': ig('gabidollarfit-2026-10-07-01'),
    'gallery-3': ig('sezthebezt-2026-10-08-05')
  },
  'competition-prep': {
    banner: ig('ethan-lifts-2026-10-04-01'),
    body: ig('teamjd-2025-09-25-02'),
    'gallery-1': ig('teamjd-2025-06-28-05'),
    'gallery-2': ig('ethan-lifts-2026-10-04-02'),
    'gallery-3': ig('teamjd-2025-06-28-07')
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
    slot('body', 'Photo beside “what it’s like”', PORTRAIT),
    ...[1, 2, 3].map((n) => slot(`gallery-${n}`, `Photo row, photo ${n}`, PORTRAIT))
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
