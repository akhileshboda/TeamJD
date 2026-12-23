const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const test = require('node:test');
const { CATEGORIES } = require('./assetClassifier');
const slots = require('./mediaSlots');

const CLIENT_SRC = path.join(__dirname, '..', '..', 'client', 'src');

async function readClientSources(dir = CLIENT_SRC) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return readClientSources(full);
    return /\.jsx?$/.test(entry.name) && !/\.test\./.test(entry.name) ? [await fs.readFile(full, 'utf8')] : [];
  }));
  return files.flat().join('\n');
}

test('slot ids are unique and every slot knows its page for previews', async () => {
  const definitions = await slots.listSlotDefinitions();
  assert.equal(new Set(definitions.map((slot) => slot.id)).size, definitions.length);
  for (const slot of definitions) {
    assert.ok(CATEGORIES.includes(slot.category), `${slot.id} category ${slot.category}`);
    assert.ok(['image', 'video'].includes(slot.kind), slot.id);
    assert.match(slot.pagePath, /^\/(about|contact|results|services(\/[a-z-]+)?)?$/, slot.id);
  }
});

test('client code and the slot registry reference the same slots', async () => {
  const source = await readClientSources();
  const definitions = await slots.listSlotDefinitions();
  const ids = new Set(definitions.map((slot) => slot.id));

  // Every literal slot id the client asks for must exist, or Jake's upload would never show.
  const literals = [...source.matchAll(/['"`]((?:home|about|contact)\.[a-z0-9-]+)['"`]/g)].map((m) => m[1]);
  for (const id of literals) assert.ok(ids.has(id), `client uses unknown slot ${id}`);

  // Every fixed slot must be rendered somewhere, or Jake could edit a spot that changes nothing.
  for (const slot of definitions.filter((definition) => !definition.id.startsWith('services.'))) {
    const numbered = slot.id.match(/^(.*-)\d+$/);
    const used = source.includes(`'${slot.id}'`) || (numbered && source.includes(`\`${numbered[1]}\${`));
    assert.ok(used, `slot ${slot.id} is not rendered by the client`);
  }

  // Service slots are built from the service slug; each part must be requested by the client.
  for (const part of ['hero', 'banner', 'body']) {
    assert.ok(source.includes(`.${part}\``) || source.includes(`'${part}'`), `service slot part ${part} is not rendered`);
  }
});

test('dashboard and public service slots resolve the same live-photo fallbacks and preserve replacements', async () => {
  const definitions = (await slots.listSlotDefinitions()).filter((slot) => slot.id.startsWith('services.'));
  const client = await fs.readFile(path.join(CLIENT_SRC, 'components', 'service', 'photos.js'), 'utf8');
  const moduleSource = client.replace('import.meta.env.VITE_R2_ASSET_BASE_URL', 'undefined');
  const { SERVICE_PHOTOS, spotPhoto } = await import(`data:text/javascript;base64,${Buffer.from(moduleSource).toString('base64')}`);
  const services = JSON.parse(await fs.readFile(path.join(__dirname, '..', 'seed', 'services.json'), 'utf8'));
  const sourcesByService = new Map();
  for (const service of services) {
    const paths = new Set();
    for (const part of ['banner', 'body']) {
      const slot = definitions.find((slot) => slot.id === `services.${service.slug}.${part}`);
      assert.equal(slot.defaultKey, null, slot.id);
      assert.ok(slot.defaultPath, slot.id);
      assert.doesNotMatch(slot.defaultPath, /service-|jake-hero|cms\/development/, slot.id);
      const photo = spotPhoto((slotId, src, alt) => ({ slotId, src, alt, replaced: false }), service, part);
      assert.equal(new URL(photo.src).pathname, `/${slot.defaultPath}`, slot.id);
      assert.equal(photo.src, SERVICE_PHOTOS[service.id][part].src);
      paths.add(slot.defaultPath);
      const replacement = spotPhoto((slotId) => ({ slotId, src: '/chosen.webp', replaced: true }), service, part);
      assert.equal(replacement.src, '/chosen.webp');
      assert.equal(replacement.fit, undefined, 'a chosen photo keeps the CMS crop');
    }
    sourcesByService.set(service.id, paths);
  }
  // The same service may repeat its proof, but each service has its own photo.
  const paths = [...sourcesByService.values()].flatMap((paths) => [...paths]);
  assert.equal(new Set(paths).size, paths.length);
  assert.equal(SERVICE_PHOTOS['online-coaching'].banner.fit, 'contain', 'comparisons show whole');
});
