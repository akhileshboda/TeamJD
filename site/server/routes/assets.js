const crypto = require('crypto');
const express = require('express');
const {
  adminAttemptLimiter,
  manualOperationLimiter,
  publicAssetLimiter
} = require('../middleware/rateLimits');
const {
  AssetNotFoundError,
  AssetMapNotReadyError,
  discoverDropboxAssets,
  getAssetManifest,
  getAssetMap,
  getAssetServiceStatus,
  getAssetUrl,
  getSetupStatus,
  isR2AssetMode,
  isProductionAssetMode,
  planAssetSync,
  runManualAssetSync,
  streamDropboxAsset,
  refreshAssetMap
} = require('../services/dropbox');
const { getCmsStore } = require('../services/cmsStore');

const router = express.Router();
const ASSET_REDIRECT_CACHE_SECONDS = 60 * 60;

// The stored manifest also records Dropbox paths, R2 object keys, revisions and
// sizes for the sync. The public endpoints only need what a browser renders.
const PUBLIC_ASSET_FIELDS = ['key', 'category', 'url', 'name', 'contentType', 'extension', 'width', 'height', 'updatedAt'];

function toPublicAsset(asset) {
  const publicAsset = {};
  for (const field of PUBLIC_ASSET_FIELDS) {
    if (asset && asset[field] !== undefined) publicAsset[field] = asset[field];
  }
  return publicAsset;
}

function toPublicManifest(manifest) {
  const assets = {};
  for (const [key, asset] of Object.entries(manifest?.assets || {})) {
    assets[key] = toPublicAsset(asset);
  }
  return {
    generatedAt: manifest?.generatedAt ?? null,
    source: manifest?.source ?? 'empty',
    assetCount: manifest?.assetCount ?? Object.keys(assets).length,
    assets,
    byCategory: manifest?.byCategory || {}
  };
}

function sendAssetError(res, error, fallbackMessage) {
  if (error instanceof AssetNotFoundError) {
    return res.status(error.statusCode).json({ error: error.message });
  }

  if (error instanceof AssetMapNotReadyError) {
    return res.status(error.statusCode).json({ error: error.message });
  }

  return res.status(500).json({ error: fallbackMessage });
}

function getSessionAuthState(req) {
  if (!req.session?.dropbox) {
    return undefined;
  }

  return {
    accessToken: req.session.dropbox.accessToken,
    refreshToken: req.session.dropbox.refreshToken
  };
}

function requireSyncAdmin(req, res, next) {
  const expectedToken = process.env.ASSET_SYNC_ADMIN_TOKEN;
  const header = req.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';

  if (!expectedToken) {
    return res.status(503).json({ error: 'Asset sync admin token is not configured.' });
  }

  if (!token) {
    return res.status(401).json({ error: 'Missing bearer token.' });
  }

  // Hash first so timingSafeEqual always compares fixed-size buffers, including
  // when an attacker supplies a token with a different length.
  const expectedBuffer = crypto.createHash('sha256').update(expectedToken).digest();
  const providedBuffer = crypto.createHash('sha256').update(token).digest();
  const tokenMatches = crypto.timingSafeEqual(expectedBuffer, providedBuffer);

  if (!tokenMatches) {
    return res.status(403).json({ error: 'Invalid bearer token.' });
  }

  return next();
}

router.get('/', publicAssetLimiter, async (req, res) => {
  try {
    // Photos and videos Jake has published from the dashboard ride along with the
    // manifest, so the site needs no extra request; a store failure leaves the
    // built-in media in place.
    const [manifest, slots] = await Promise.all([getAssetManifest(), getCmsStore().getPublic('slots').catch((error) => {
      console.error('[cms] media slots unavailable, serving built-in media:', error.message);
      return {};
    })]);

    res.set('Cache-Control', 'no-cache, max-age=0, must-revalidate');
    return res.json({ ...toPublicManifest(manifest), slots });
  } catch (error) {
    console.error('GET /api/assets error:', error);
    res.set('Cache-Control', 'no-cache, max-age=0, must-revalidate');
    return res.json({
      generatedAt: null,
      source: 'empty',
      assetCount: 0,
      assets: {},
      byCategory: {}
    });
  }
});

router.get('/manifest', publicAssetLimiter, async (req, res) => {
  try {
    const manifest = await getAssetManifest();

    res.set('Cache-Control', 'no-cache, max-age=0, must-revalidate');
    return res.json(toPublicManifest(manifest));
  } catch (error) {
    console.error('GET /api/assets/manifest error:', error);
    return sendAssetError(res, error, 'Failed to load asset manifest.');
  }
});

async function handleRefreshAssetMap(req, res) {
  try {
    await refreshAssetMap();
    const manifest = await getAssetManifest();

    return res.json({ ...manifest, refreshed: true });
  } catch (error) {
    console.error(`${req.method} /api/assets/refresh error:`, error);
    try {
      const currentManifest = await getAssetManifest();
      return res.status(error.statusCode || 500).json({
        error: error.message || 'Failed to refresh assets.',
        code: error.code || 'ASSET_REFRESH_FAILED',
        details: error.details || null,
        currentManifest
      });
    } catch (_) {
      return res.status(error.statusCode || 500).json({
        error: error.message || 'Failed to refresh assets.',
        code: error.code || 'ASSET_REFRESH_FAILED',
        details: error.details || null
      });
    }
  }
}

router.post(
  '/refresh',
  adminAttemptLimiter,
  requireSyncAdmin,
  manualOperationLimiter,
  handleRefreshAssetMap
);
router.get('/refresh', publicAssetLimiter, (req, res) => {
  res.set('Allow', 'POST');
  return res.status(405).json({ error: 'Method not allowed.' });
});

// Public, so only what /healthz already shows. Dropbox paths, sync state and error
// text stay behind the bearer token at /setup-status.
router.get('/status', publicAssetLimiter, (req, res) => {
  const { state, cacheReady, source } = getAssetServiceStatus();
  return res.json({ state, cacheReady, source });
});

router.get('/setup-status', adminAttemptLimiter, requireSyncAdmin, async (req, res) => {
  try {
    const manifest = await getAssetManifest().catch(() => null);
    return res.json(getSetupStatus(manifest));
  } catch (error) {
    console.error('GET /api/assets/setup-status error:', error);
    return res.status(500).json({ error: 'Failed to load setup status.' });
  }
});

router.get('/sync/plan', adminAttemptLimiter, requireSyncAdmin, async (req, res) => {
  try {
    const plan = await planAssetSync({ record: true, source: 'api' });
    return res.status(plan.ok ? 200 : 400).json(plan);
  } catch (error) {
    console.error('GET /api/assets/sync/plan error:', error);
    return res.status(500).json({ error: 'Failed to build asset sync plan.' });
  }
});

router.post('/sync', adminAttemptLimiter, requireSyncAdmin, manualOperationLimiter, async (req, res) => {
  try {
    const { report } = await runManualAssetSync();
    return res.status(report.ok ? 200 : 207).json(report);
  } catch (error) {
    console.error('POST /api/assets/sync error:', error);
    return res.status(error.statusCode || 500).json({
      error: error.message || 'Failed to run asset sync.',
      code: error.code || 'ASSET_SYNC_FAILED',
      details: error.details || null
    });
  }
});

router.get('/discover', adminAttemptLimiter, requireSyncAdmin, async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ error: 'Not found.' });
  }

  try {
    const discovery = await discoverDropboxAssets({
      authState: getSessionAuthState(req),
      folderPath: typeof req.query.path === 'string' ? req.query.path : undefined
    });

    return res.json(discovery);
  } catch (error) {
    console.error('GET /api/assets/discover error:', error);
    return res.status(500).json({ error: 'Failed to discover Dropbox assets.' });
  }
});

// ASSET_REDIRECT_FROM_MANIFEST (the UI-audit sandbox, tools/ui-audit/serve.sh): no storage
// credentials there, so redirect to the public URL the stored manifest already records instead of
// streaming from Dropbox, which would fail.
const redirectFromManifest = () => process.env.ASSET_REDIRECT_FROM_MANIFEST === 'true';

router.get('/:assetKey', publicAssetLimiter, async (req, res) => {
  try {
    if (!isProductionAssetMode() && !isR2AssetMode() && !redirectFromManifest()) {
      return await streamDropboxAsset(req.params.assetKey, res);
    }

    const assetUrl = await getAssetUrl(req.params.assetKey);

    if (!assetUrl) {
      return res.status(404).json({ error: 'Asset not found.' });
    }

    res.set(
      'Cache-Control',
      `public, max-age=${ASSET_REDIRECT_CACHE_SECONDS}, stale-while-revalidate=86400`
    );

    return res.redirect(assetUrl);
  } catch (error) {
    console.error(`GET /api/assets/${req.params.assetKey} error:`, error);
    return sendAssetError(res, error, 'Failed to resolve asset.');
  }
});

module.exports = router;
module.exports.requireSyncAdmin = requireSyncAdmin;
module.exports.toPublicManifest = toPublicManifest;
