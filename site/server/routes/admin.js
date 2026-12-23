const express = require('express');
const { requireAdmin, requireSameOrigin } = require('../middleware/adminAuth');
const { getAnalytics } = require('../services/analytics');
const { getCmsStore } = require('../services/cmsStore');
const { getAssetManifest } = require('../services/dropbox');
const { getPublicR2Url } = require('../services/r2');
const mediaSlots = require('../services/mediaSlots');
const ingest = require('../services/mediaIngest');
const { createAdminContentRouter } = require('./adminContent');
const { readChangelog } = require('../services/changelog');
const { getMailConfig } = require('../services/mail');
const { isMaintenanceModeEnabled, isMaintenanceModeEnabledByEnv } = require('../middleware/maintenanceMode');

// Dashboard API, signed-in admins only (see routes/adminAuth.js for sign-in).
// Every route here is Jake-facing, so errors carry plain-English messages the
// dashboard shows as-is.

// Errors with a statusCode carry a message written for Jake; anything else is unexpected.
function sendError(res, error) {
  if (!error.statusCode) console.error('[cms]', error);
  return res
    .status(error.statusCode || 500)
    .json({ error: error.statusCode ? error.message : 'Something went wrong. Please try again.' });
}

const handle = (fn) => async (req, res) => {
  try {
    const body = await fn(req, res);
    if (!res.headersSent) res.json(body);
  } catch (error) {
    sendError(res, error);
  }
};

function failure(statusCode, message) {
  return Object.assign(new Error(message), { statusCode });
}

function builtInUrl(slot, manifest) {
  if (slot.defaultPath) return getPublicR2Url(slot.defaultPath);
  return manifest.assets?.[slot.defaultKey]?.url || null;
}

function createAdminRouter(options = {}) {
  const router = express.Router();
  const parseJson = express.json({ limit: '16kb', strict: true });
  const analytics = options.analytics || getAnalytics();
  const store = options.store || getCmsStore();
  const removeFiles = options.removeFiles || ingest.deleteAssetFiles;

  router.use(requireSameOrigin, requireAdmin(options.access));

  router.get('/me', (req, res) => res.json({ email: req.admin.email }));
  router.use(createAdminContentRouter({ store }));

  router.get('/stats', handle((req) => analytics.getStats(String(req.query.range || '30d'))));

  router.get('/changelog', handle(async () => ({ entries: await readChangelog(options.changelogPath) })));

  // ── Settings (apply immediately) ───────────────────────────────────────────

  async function settingsView() {
    const [settings, services, requests] = await Promise.all([store.getSettings(), store.getPublic('services'), store.listRequests()]);
    return {
      settings,
      requests: requests.items,
      // What each setting falls back to, so the dashboard can say so.
      defaults: {
        enquiriesTo: (process.env.ENQUIRY_NOTIFICATION_TO || '').trim(),
        maintenanceByEnv: isMaintenanceModeEnabledByEnv()
      },
      siteIsLive: !isMaintenanceModeEnabled(process.env, settings),
      enquiriesGoTo: getMailConfig().notificationTo,
      bookingLinks: services.map((service) => ({
        id: service.id,
        name: service.name,
        bookingUrl: service.cta_url,
        applicationUrl: service.application_required ? service.application_url : null
      }))
    };
  }

  router.get('/settings', handle(settingsView));

  router.put('/settings/:section', parseJson, handle(async (req) => {
    await store.updateSettings(req.params.section, req.body, req.admin.email);
    return settingsView();
  }));

  // ── Requests for Jake (Home's "Needs you") ─────────────────────────────────

  router.get('/requests', handle(() => store.listRequests()));
  router.post('/requests', parseJson, handle((req, res) => {
    res.status(201);
    return store.addRequest(req.body, req.admin.email);
  }));
  router.post('/requests/:id/answer', parseJson, handle((req) => store.answerRequest(req.params.id, req.body, req.admin.email)));
  router.delete('/requests/:id', handle(async (req, res) => {
    await store.removeRequest(req.params.id);
    res.status(204).end();
  }));

  // ── Gaps: what the public pages are missing that only Jake can give ─────────
  // Read from published content, so a gap closes as soon as his fix is live.

  // ── Result facts: what the Results screen groups and marks by ─────────────
  // Every result, live or not, with its service and whether it has the client's
  // words, read from the copy Jake is editing (the draft, else what is live).

  router.get('/result-facts', handle(async () => {
    const data = await store.read((current) => current);
    const wordsOf = (result) => String((typeof result.testimonial === 'object' ? result.testimonial?.quote : result.testimonial) || '').trim();
    const items = (data.collections.results || []).map((record) => {
      const current = record.draft || record.published || {};
      return { id: record.id, serviceId: current.serviceId || null, hasWords: Boolean(wordsOf(current)) };
    });
    return { items };
  }));

  router.get('/gaps', handle(async () => {
    const data = await store.read((current) => current);
    const live = (name) => (data.collections[name] || []).filter((record) => record.published && !record.hiddenAt)
      .map((record) => ({ id: record.id, ...record.published }));
    const services = live('services');
    const results = live('results');
    const gaps = [];
    for (const service of services) {
      const count = results.filter((result) => result.serviceId === service.id).length;
      if (count === 0) gaps.push({ kind: 'service-no-results', serviceId: service.id, service: service.name, slug: service.slug });
    }
    const unlinked = results.filter((result) => !services.some((service) => service.id === result.serviceId));
    if (unlinked.length) gaps.push({ kind: 'results-no-service', count: unlinked.length, ids: unlinked.map((result) => result.id) });
    // A testimonial is stored as { quote, author, ... }; older records may hold plain text.
    const wordsOf = (result) => String((typeof result.testimonial === 'object' ? result.testimonial?.quote : result.testimonial) || '').trim();
    const noWords = results.filter((result) => !wordsOf(result));
    if (noWords.length) gaps.push({ kind: 'results-no-words', count: noWords.length, of: results.length });
    const competition = services.find((service) => service.id === 'competition-prep');
    if (competition && !(competition.federations || []).length) {
      gaps.push({ kind: 'service-no-federations', serviceId: competition.id, service: competition.name, slug: competition.slug });
    }
    // Home also lists the live results and each service's proof, from the same read.
    const serviceName = Object.fromEntries(services.map((service) => [service.id, service.name]));
    const rows = results.map((result) => ({
      id: result.id,
      client: result.caption || result.name || 'Untitled result',
      service: serviceName[result.serviceId] || null,
      serviceId: serviceName[result.serviceId] ? result.serviceId : null,
      hasWords: Boolean(wordsOf(result)),
      image: result.image?.src || null,
    }));
    const proof = services.map((service) => {
      const own = rows.filter((row) => row.service === service.name);
      return { id: service.id, name: service.name, slug: service.slug, federations: service.federations || [], included: (service.includes || []).length, live: own.length, withWords: own.filter((row) => row.hasWords).length };
    });
    // The sidebar and Home's link rows show how many questions are live.
    return { gaps, results: rows, services: proof, faqs: live('faqs').length };
  }));

  // ── Page photo spots ───────────────────────────────────────────────────────

  router.get('/placements', handle(async () => {
    const [definitions, data, manifest] = await Promise.all([
      store.getPublic('services').then((services) => mediaSlots.listSlotDefinitions(services)),
      store.read((current) => current),
      getAssetManifest().catch(() => ({ assets: {} }))
    ]);
    const records = new Map(data.collections.placements.map((record) => [record.id, record]));
    const assets = new Map(data.media.map((asset) => [asset.id, asset]));
    const slots = definitions.map((slot) => {
      const record = records.get(slot.id);
      return {
        ...slot,
        builtInUrl: builtInUrl(slot, manifest),
        record: record ? { rev: record.rev, draft: record.draft, published: record.published, status: store.statusOf(record) } : null,
        draftAsset: record?.draft.assetId ? assets.get(record.draft.assetId) || null : null,
        liveAsset: record?.published?.assetId ? assets.get(record.published.assetId) || null : null
      };
    });
    return { slots, storage: ingest.getStorageStatus() };
  }));

  router.put('/placements/:slotId', parseJson, handle(async (req) => {
    const slot = await mediaSlots.getSlotDefinition(req.params.slotId, await store.getPublic('services'));
    if (!slot) throw failure(404, 'That image is no longer on the page.');
    const { assetId, alt, focus, zoom, trim } = req.body || {};
    const draft = { assetId: assetId || null, alt: alt || '', focus, zoom, trim: null };
    if (draft.assetId) {
      const media = await store.read((data) => data.media);
      const asset = media.find((item) => item.id === draft.assetId);
      if (!asset) throw failure(404, 'That file is no longer in the media library.');
      if (asset.kind !== slot.kind) throw failure(400, slot.kind === 'video' ? 'This place on the page needs a video.' : 'This place on the page needs a photo.');
      // A photo has no part that loops, so a trim sent with one is dropped.
      if (asset.kind === 'video') draft.trim = trim;
    }
    return store.saveDraft('placements', slot.id, { draft, rev: req.body?.rev }, req.admin.email, { label: slot.label, page: slot.page });
  }));

  // ── Media library ──────────────────────────────────────────────────────────

  router.get('/media', handle(async () => ({ items: await store.listMedia(), storage: ingest.getStorageStatus() })));

  router.patch('/media/:id', parseJson, handle((req) => store.updateMedia(req.params.id, { alt: req.body?.alt })));

  router.delete('/media/:id', handle(async (req) => {
    const asset = await store.removeMedia(req.params.id);
    await removeFiles(asset).catch((error) => console.error('[cms] could not delete media files:', error.message));
    return { id: asset.id, deleted: true };
  }));

  router.post('/media/uploads', parseJson, handle((req, res) => {
    const { fileName, size } = req.body || {};
    res.status(201);
    return ingest.createUploadSession({ fileName, size, uploadedBy: req.admin.email });
  }));

  router.put('/uploads/:uploadId/chunks/:index', handle((req) => (
    ingest.appendChunk(req.params.uploadId, Number(req.params.index), req)
  )));

  router.post('/uploads/:uploadId/complete', handle((req, res) => {
    res.status(202);
    return ingest.completeUpload(req.params.uploadId, { storage: options.storage, onAsset: (asset) => store.addMedia(asset) });
  }));

  router.get('/jobs/:jobId', handle((req) => {
    const job = ingest.getJob(req.params.jobId);
    if (!job) throw failure(404, 'That upload could not be found.');
    return job;
  }));

  return router;
}

module.exports = { createAdminRouter };
