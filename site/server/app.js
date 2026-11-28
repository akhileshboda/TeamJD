// Load .env before any module below reads process.env at import time (the content
// store and analytics resolve their data paths when they are first required).
require('dotenv').config();

const fs = require('fs');
const path = require('path');
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const authRouter = require('./routes/auth');
const assetsRouter = require('./routes/assets');
const enquiriesRouter = require('./routes/enquiries');
const { createAdminRouter } = require('./routes/admin');
const { createAdminAuthRouter } = require('./routes/adminAuth');
const { createAnalyticsRouter } = require('./routes/analytics');
const { createContentRouter } = require('./routes/content');
const { getCmsStore } = require('./services/cmsStore');
const { runInstagramImport } = require('./services/instagramImport');
const { clearLeftoverUploads } = require('./services/mediaIngest');
const { buildSitemap } = require('./services/sitemap');
const { applyRouteToShell, buildLlmsTxt, buildRobotsTxt, resolveRoute } = require('./services/seo');
const { requestCounter, startCapacityMonitor } = require('./services/capacityMonitor');
const { MAINTENANCE_PAGE_PATH, createMaintenanceMode } = require('./middleware/maintenanceMode');
const { siteGate } = require('./middleware/siteGate');
const { createSiteAuthRouter } = require('./routes/siteAuth');
const { securityHeaders } = require('./middleware/securityHeaders');
const { createHttpsOnly } = require('./middleware/httpsOnly');
const { genericApiLimiter } = require('./middleware/rateLimits');
const { sendStaticPage } = require('./utils/staticPages');
const { isDevBypass } = require('./services/adminAuth');
const {
  getAssetManifest,
  getAssetServiceStatus,
  preloadAssetMap,
  runStartupAssetSync,
  startAssetPoller
} = require('./services/dropbox');


// Runtime state can contain session and provider metadata. Keep newly created
// files private even when the host user's default umask is permissive.
process.umask(0o077);

const requiredAuthEnvVars = [
  'DROPBOX_APP_KEY',
  'DROPBOX_APP_SECRET',
  'DROPBOX_REDIRECT_URI',
  'SESSION_SECRET'
];

for (const envVar of requiredAuthEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required auth environment variable: ${envVar}`);
  }
}

if (process.env.CMS_DEV_BYPASS === 'true' && !isDevBypass()) {
  console.warn('[security] CMS_DEV_BYPASS is ignored: it only works for a local development run.');
}

const syncToken = process.env.ASSET_SYNC_ADMIN_TOKEN;
if (syncToken && syncToken.length < 32) {
  console.warn('[security] ASSET_SYNC_ADMIN_TOKEN is shorter than 32 characters. Replace it with `openssl rand -hex 24`.');
}

const app = express();
app.disable('x-powered-by');
app.use(securityHeaders);
// Redirects plain-HTTP visitors and sends HSTS (production, behind the tunnel only).
app.use(createHttpsOnly());
// Only the local Cloudflare tunnel may supply proxy metadata. Limiter keys use
// validated CF-Connecting-IP values and never use arbitrary X-Forwarded-For.
app.set('trust proxy', 'loopback');
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '127.0.0.1';
const listenHost = host === 'localhost' ? '127.0.0.1' : host;
const publicBaseUrl = (process.env.PUBLIC_BASE_URL || 'https://team-jd.com.au').replace(/\/+$/, '');
// APP_ENV, not NODE_ENV, tells staging apart: both run with NODE_ENV=production.
const isStaging = process.env.APP_ENV === 'staging';
const publicDir = path.join(__dirname, '..', 'public');
const dataDir = path.join(__dirname, '..', 'data');
const generatedAssetsDir = path.join(publicDir, 'assets', 'generated');
const staticErrorPages = new Set(['/404.html', '/500.html', '/503.html', '/offline.html']);
const spaRoutes = new Set(['/', '/about', '/services', '/results', '/contact', '/privacy']);

fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(generatedAssetsDir, { recursive: true });

function getHtmlFilePath(requestPath) {
  let decodedPath;

  try {
    decodedPath = decodeURIComponent(requestPath.split('?')[0]);
  } catch (error) {
    return null;
  }

  const cleanPath = decodedPath.endsWith('/') ? `${decodedPath}index.html` : decodedPath;
  const htmlPath = path.extname(cleanPath) ? cleanPath : `${cleanPath}/index.html`;
  const resolvedPath = path.resolve(publicDir, `.${htmlPath}`);
  const relativePath = path.relative(publicDir, resolvedPath);

  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    return null;
  }

  return resolvedPath;
}

function shouldServeHtml(req) {
  if (!['GET', 'HEAD'].includes(req.method)) {
    return false;
  }

  if (path.extname(req.path) && path.extname(req.path) !== '.html') {
    return false;
  }

  return req.accepts('html');
}

function getNormalizedRequestPath(requestPath) {
  let decodedPath;

  try {
    decodedPath = decodeURIComponent(requestPath.split('?')[0]);
  } catch (error) {
    return null;
  }

  if (!decodedPath.startsWith('/')) {
    decodedPath = `/${decodedPath}`;
  }

  if (decodedPath.length > 1) {
    decodedPath = decodedPath.replace(/\/+$/, '');
  }

  return decodedPath || '/';
}

function isStaticErrorPage(req) {
  const normalizedPath = getNormalizedRequestPath(req.path);
  return Boolean(normalizedPath && staticErrorPages.has(normalizedPath));
}

function shouldServeSpaShell(req) {
  if (!shouldServeHtml(req)) {
    return false;
  }

  const normalizedPath = getNormalizedRequestPath(req.path);

  if (!normalizedPath || path.extname(normalizedPath)) {
    return false;
  }

  if (spaRoutes.has(normalizedPath)) {
    return true;
  }

  // /admin and every dashboard route under it are client-side routes.
  return /^\/services\/[^/]+$/.test(normalizedPath) || /^\/admin(\/[a-z0-9\-/]*)?$/i.test(normalizedPath);
}

function sendStaticErrorPage(res, statusCode, fileName, fallbackMessage) {
  return sendStaticPage(res, {
    statusCode,
    filePath: path.join(publicDir, fileName),
    fallbackMessage
  });
}

function rewriteAssetUrls(html, manifest) {
  return html.replace(
    /(?:https:\/\/jakededert\.fit)?\/api\/assets\/([a-z0-9-]+)/gi,
    (matchedUrl, assetKey) => {
      const localUrl = manifest.assets?.[assetKey]?.url;
      if (!localUrl) return matchedUrl;
      if (/^https?:\/\//i.test(localUrl)) return localUrl;
      // OG/Twitter meta tags use absolute URLs — preserve domain when the original was absolute
      if (matchedUrl.startsWith('https://')) {
        return new URL(localUrl, publicBaseUrl).toString();
      }
      return localUrl;
    }
  );
}

async function serveManifestBackedHtml(req, res, next) {
  if (!shouldServeHtml(req)) {
    return next();
  }

  if (isStaticErrorPage(req)) {
    return next();
  }

  const htmlPath = getHtmlFilePath(req.path);

  if (!htmlPath) {
    return next();
  }

  try {
    const [html, manifest] = await Promise.all([
      fs.promises.readFile(htmlPath, 'utf8'),
      getAssetManifest()
    ]);
    const rewrittenHtml = rewriteAssetUrls(html, manifest);

    res.set('Content-Type', 'text/html; charset=utf-8');
    res.set('Cache-Control', 'no-cache');

    if (req.method === 'HEAD') {
      return res.end();
    }

    return res.send(rewrittenHtml);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return next();
    }

    console.error(`HTML asset rewrite failed for ${req.path}:`, error);
    return next();
  }
}

app.get('/healthz', (req, res) => {
  const assets = getAssetServiceStatus();
  const ready = assets.cacheReady && assets.state === 'ready';

  res.set('Cache-Control', 'no-store');
  return res.status(ready ? 200 : 503).json({
    status: ready ? 'ok' : 'unavailable',
    uptimeSeconds: Math.floor(process.uptime()),
    assets: {
      state: assets.state,
      cacheReady: assets.cacheReady,
      source: assets.source
    }
  });
});
app.use(requestCounter);
// Session runs before the staging and maintenance gates so people signed in
// (through the gate, or as dashboard admins) see the real site behind them.
app.use(
  session({
    store: new SQLiteStore({
      dir: './data',
      db: 'sessions.sqlite',
      table: 'sessions',
      createDirIfNotExists: true,
      concurrentDB: true
    }),
    name: 'teamjd.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000
    }
  })
);
app.use(siteGate);
app.use('/api/auth', createSiteAuthRouter());
// While gated, the homepage serves the maintenance page with the home route's
// real search tags so the site stays findable. Function declarations below.
app.use(createMaintenanceMode({ renderHoldingPage }));
app.use('/auth', authRouter);
app.use('/api/assets', assetsRouter);
app.use('/api/enquiries', enquiriesRouter);
app.use('/api/analytics', createAnalyticsRouter());
app.use('/api/content', createContentRouter());
app.use('/api/admin/auth', createAdminAuthRouter());
app.use('/api/admin', createAdminRouter());
// Known API families above have stricter independent budgets. This governs any
// remaining or future /api route, including unknown paths.
app.use('/api', genericApiLimiter);
// Generated from the live services; replaces the old static public/sitemap.xml.
app.get('/sitemap.xml', async (req, res, next) => {
  try {
    const store = getCmsStore();
    const [services, lastmod] = await Promise.all([
      store.getPublic('services'),
      store.read((data) => Object.values(data.collections).flat()
        .map((record) => record.publishedAt || '').sort().pop()?.slice(0, 10) || new Date().toISOString().slice(0, 10))
    ]);
    res.type('application/xml').set('Cache-Control', 'public, max-age=3600');
    return res.send(buildSitemap({ baseUrl: publicBaseUrl, services, lastmod }));
  } catch (error) {
    return next(error);
  }
});
// Live content for crawler-facing output. A store hiccup degrades to the built-in
// words rather than failing the page.
async function loadSeoData() {
  const store = getCmsStore();
  const [services, faqs] = await Promise.all([
    store.getPublic('services').catch(() => []),
    store.getPublic('faqs').catch(() => [])
  ]);
  return { services, faqs, settings: store.cachedSettings() };
}

async function renderHoldingPage() {
  const [html, data, imageUrl] = await Promise.all([
    fs.promises.readFile(MAINTENANCE_PAGE_PATH, 'utf8'),
    loadSeoData(),
    shareImageUrl('jake-hero')
  ]);
  const route = resolveRoute({ pathname: '/', baseUrl: publicBaseUrl, staging: isStaging, ...data });
  return applyRouteToShell(html, route, { baseUrl: publicBaseUrl, imageUrl });
}

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').set('Cache-Control', 'public, max-age=3600');
  return res.send(buildRobotsTxt({ baseUrl: publicBaseUrl, staging: isStaging }));
});

for (const [route, full] of [['/llms.txt', false], ['/llms-full.txt', true]]) {
  app.get(route, async (req, res, next) => {
    try {
      const data = await loadSeoData();
      res.type('text/plain; charset=utf-8').set('Cache-Control', 'public, max-age=3600');
      return res.send(buildLlmsTxt({ baseUrl: publicBaseUrl, full, ...data }));
    } catch (error) {
      return next(error);
    }
  });
}

app.use(serveManifestBackedHtml);
app.use(
  '/assets/generated',
  express.static(generatedAssetsDir, {
    maxAge: 24 * 60 * 60 * 1000,
    etag: true,
    lastModified: true
  })
);
app.use(express.static(publicDir));

// Serve built React app (production). SITE_DIST_DIR lets a local review sandbox serve its own build
// (tools/ui-audit/serve.sh) without touching the shared site/dist another sandbox is serving.
const distDir = process.env.SITE_DIST_DIR ? path.resolve(process.env.SITE_DIST_DIR) : path.join(__dirname, '..', 'dist');
// index: false so '/' goes through the handler below, which writes each page's
// own head tags into the built shell.
app.use(express.static(distDir, { index: false }));

// Absolute URL for a share image: the asset's real (R2) address when the manifest
// has it, otherwise the manifest-backed redirect on this site.
async function shareImageUrl(assetKey) {
  const manifest = await getAssetManifest().catch(() => null);
  const url = manifest?.assets?.[assetKey]?.url;
  if (url) return new URL(url, publicBaseUrl).toString();
  return `${publicBaseUrl}/api/assets/${assetKey}`;
}

app.get('*', async (req, res, next) => {
  const distIndex = path.join(distDir, 'index.html');
  if (!fs.existsSync(distIndex) || !shouldServeSpaShell(req)) return next();

  try {
    const [shell, data] = await Promise.all([fs.promises.readFile(distIndex, 'utf8'), loadSeoData()]);
    const route = resolveRoute({
      pathname: req.path,
      baseUrl: publicBaseUrl,
      staging: isStaging,
      ...data
    });
    if (!route) return res.sendFile(distIndex);

    const imageUrl = await shareImageUrl(route.service?.hero_image || 'jake-hero');
    res.status(route.status).set('Cache-Control', 'no-cache');
    if (route.noindex) res.set('X-Robots-Tag', 'noindex, nofollow');
    res.type('text/html; charset=utf-8');
    return res.send(req.method === 'HEAD' ? '' : applyRouteToShell(shell, route, { baseUrl: publicBaseUrl, imageUrl }));
  } catch (error) {
    // The page still works without the per-route tags.
    console.error(`SEO shell failed for ${req.path}:`, error);
    return res.sendFile(distIndex);
  }
});

app.use((error, req, res, next) => {
  if (
    req.path.startsWith('/api/') &&
    ['entity.parse.failed', 'entity.too.large'].includes(error.type)
  ) {
    return res.status(400).json({
      ok: false,
      error: {
        code: error.type === 'entity.too.large' ? 'REQUEST_TOO_LARGE' : 'INVALID_JSON',
        message: error.type === 'entity.too.large'
          ? 'The request body is too large.'
          : 'The request body must be valid JSON.'
      }
    });
  }

  console.error('Unhandled Team JD site error:', error);
  if (res.headersSent) return next(error);

  if (req.path.startsWith('/api/')) {
    return res.status(500).json({ error: 'Internal server error.' });
  }

  if (!shouldServeHtml(req)) {
    return res.type('text/plain').status(500).send('Internal server error.');
  }

  return sendStaticErrorPage(res, 500, '500.html', 'Internal server error.');
});

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found.' });
  }

  if (!shouldServeHtml(req)) {
    return res.type('text/plain').status(404).send('Not found.');
  }

  return sendStaticErrorPage(res, 404, '404.html', 'Not found.');
});

async function startServer() {
  await preloadAssetMap();
  // Load (and on first run, seed) the dashboard's content store before serving:
  // the maintenance gate and enquiry email read its settings synchronously.
  await getCmsStore().getSettings();
  await clearLeftoverUploads();

  await new Promise((resolve, reject) => {
    const server = app.listen(port, listenHost);

    server.once('listening', () => {
      console.log(`Team JD site running at http://${host}:${port}`);
      resolve();
    });
    server.once('error', reject);
  });

  startAssetPoller();
  startCapacityMonitor();
  // Copies the Instagram photos into this environment's media library once.
  setImmediate(() => {
    runInstagramImport(getCmsStore())
      .then((outcome) => { if (outcome.status === 'imported') console.log('[cms] Instagram import:', outcome); })
      .catch((error) => console.error('[cms] Instagram import failed; it will retry on next start:', error.message));
  });
  setImmediate(() => {
    runStartupAssetSync().catch((error) => {
      console.error('Failed to run startup asset sync:', error);
    });
  });
}

startServer().catch((error) => {
  console.error('Failed to start Team JD site:', error);
  process.exit(1);
});
