// Dashboard API client. Every error message is shown to Jake as-is, so failures
// that never reach the server get a plain-English message too.

export const SIGNED_OUT_EVENT = 'jd-admin:signed-out'
export const SIGNED_IN_EVENT = 'jd-admin:signed-in'
const NETWORK_MESSAGE = 'Could not reach the server. Check your connection and try again.'
const POLL_INTERVAL_MS = 1500
const CHUNK_RETRIES = 3

// Review states for screenshots and checks (`?state=loading|empty|error` on a
// local copy of the site only): every screen's data request then hangs, fails
// or comes back empty, so its loading, error and empty designs can be seen.
// Signing in and the shell's own requests are never touched.
const REVIEW_STATES = new Set(['loading', 'empty', 'error'])
const SHELL_PATHS = /^\/api\/admin\/(auth\/|me$)/

export function reviewState() {
  if (typeof window === 'undefined') return null
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname)) return null
  const state = new URLSearchParams(window.location.search).get('state')
  return REVIEW_STATES.has(state) ? state : null
}

function emptied(data) {
  if (!data || typeof data !== 'object') return data
  const out = { ...data }
  for (const key of ['items', 'slots', 'entries', 'topPages', 'sources', 'gaps', 'results', 'services']) if (Array.isArray(out[key])) out[key] = []
  if (typeof out.faqs === 'number') out.faqs = 0
  if (out.enquiries) out.enquiries = { ...out.enquiries, current: 0, previous: 0 }
  if (out.current) out.current = { visits: 0, pageViews: 0 }
  if (out.previous) out.previous = { visits: 0, pageViews: 0 }
  if (Array.isArray(out.daily)) out.daily = out.daily.map((day) => ({ ...day, visits: 0, pageViews: 0, previousVisits: 0 }))
  return out
}

export async function adminRequest(path, options = {}) {
  const state = (options.method || 'GET') === 'GET' && !SHELL_PATHS.test(path) ? reviewState() : null
  if (state === 'loading') return new Promise(() => {})
  if (state === 'error') throw new Error(NETWORK_MESSAGE)
  const data = await send(path, options)
  return state === 'empty' ? emptied(data) : data
}

async function send(path, { method = 'GET', json, body, headers } = {}) {
  let response
  try {
    response = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: json ? { 'Content-Type': 'application/json', ...headers } : headers,
      body: json ? JSON.stringify(json) : body,
    })
  } catch {
    throw new Error(NETWORK_MESSAGE)
  }

  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (response.status === 401 && data?.code === 'SIGNED_OUT') {
    window.dispatchEvent(new Event(SIGNED_OUT_EVENT))
  }
  if (!response.ok) {
    const error = new Error(data?.error || 'Something went wrong. Please try again.')
    error.status = response.status
    error.fields = data?.fields
    throw error
  }
  return data
}

export const getSession = () => adminRequest('/api/admin/auth/session')
export const requestCode = (email) => adminRequest('/api/admin/auth/code', { method: 'POST', json: { email } })
export const verifyCode = (email, code) => adminRequest('/api/admin/auth/verify', { method: 'POST', json: { email, code } })
export const signOut = () => adminRequest('/api/admin/auth/logout', { method: 'POST' })
export const getStats = (range) => adminRequest(`/api/admin/stats?range=${encodeURIComponent(range)}`)
export const getChangelog = () => adminRequest('/api/admin/changelog').then((body) => body.entries)

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function sendChunk(uploadId, index, chunk) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await adminRequest(`/api/admin/uploads/${uploadId}/chunks/${index}`, {
        method: 'PUT',
        body: chunk,
        headers: { 'Content-Type': 'application/octet-stream' },
      })
    } catch (error) {
      // Client errors are final; only retry dropped connections and server hiccups.
      if (attempt >= CHUNK_RETRIES || (error.status && error.status < 500)) throw error
      await wait(1000 * attempt)
    }
  }
}

export async function uploadMedia(startPath, file, { onProgress = () => {} } = {}) {
  const { uploadId, chunkBytes } = await adminRequest(startPath, {
    method: 'POST',
    json: { fileName: file.name, size: file.size },
  })

  for (let offset = 0, index = 0; offset < file.size; offset += chunkBytes, index += 1) {
    await sendChunk(uploadId, index, file.slice(offset, offset + chunkBytes))
    onProgress({ phase: 'uploading', fraction: Math.min(1, (offset + chunkBytes) / file.size) })
  }

  onProgress({ phase: 'processing' })
  const { jobId } = await adminRequest(`/api/admin/uploads/${uploadId}/complete`, { method: 'POST', json: {} })

  for (;;) {
    await wait(POLL_INTERVAL_MS)
    const job = await adminRequest(`/api/admin/jobs/${jobId}`)
    if (job.status === 'done') return job
    if (job.status === 'failed') throw new Error(job.error)
  }
}

// ── Content collections ──────────────────────────────────────────────────────

export const CONTENT_CHANGED_EVENT = 'jd-admin:content-changed'
const announceChange = (result) => {
  window.dispatchEvent(new Event(CONTENT_CHANGED_EVENT))
  return result
}
const collectionPath = (collection, rest = '') => `/api/admin/collections/${collection}${rest}`

export const listItems = (collection) => adminRequest(collectionPath(collection)).then((body) => body.items)
export const getItem = (collection, id) => adminRequest(collectionPath(collection, `/${encodeURIComponent(id)}`))
export const createItem = (collection, draft) =>
  adminRequest(collectionPath(collection), { method: 'POST', json: { draft } }).then(announceChange)
export const saveDraft = (collection, id, draft, rev) =>
  adminRequest(collectionPath(collection, `/${encodeURIComponent(id)}`), { method: 'PUT', json: { draft, rev } }).then(announceChange)
export const applyAction = (collection, id, action, rev) =>
  adminRequest(collectionPath(collection, `/${encodeURIComponent(id)}/${action}`), { method: 'POST', json: rev === undefined ? undefined : { rev } })
    .then(announceChange)
export const deleteItem = (collection, id) =>
  adminRequest(collectionPath(collection, `/${encodeURIComponent(id)}`), { method: 'DELETE' }).then(announceChange)
export const reorderItems = (collection, ids) =>
  adminRequest(collectionPath(collection, '/order'), { method: 'PUT', json: { ids } }).then((body) => announceChange(body.items))
export const bulkAction = (collection, action, ids) =>
  adminRequest(collectionPath(collection, '/bulk'), { method: 'POST', json: { action, ids } }).then(announceChange)
export const previewItem = (collection, id, draft) =>
  adminRequest(collectionPath(collection, '/preview'), { method: 'POST', json: { id, draft } })
export const getPending = () => adminRequest('/api/admin/pending').then((body) => body.items)
export const publishAll = () => adminRequest('/api/admin/publish', { method: 'POST', json: { all: true } }).then(announceChange)

// ── Media library and page spots ─────────────────────────────────────────────

export const listMedia = () => adminRequest('/api/admin/media')
export const updateMedia = (id, alt) =>
  adminRequest(`/api/admin/media/${encodeURIComponent(id)}`, { method: 'PATCH', json: { alt } })
export const deleteMedia = (id) =>
  adminRequest(`/api/admin/media/${encodeURIComponent(id)}`, { method: 'DELETE' }).then(announceChange)
export const uploadToLibrary = (file, options) =>
  uploadMedia('/api/admin/media/uploads', file, options).then((job) => job.asset)
export const getPlacements = () => adminRequest('/api/admin/placements')
export const savePlacement = (slotId, { assetId, alt, focus, zoom, trim, rev }) =>
  adminRequest(`/api/admin/placements/${encodeURIComponent(slotId)}`, { method: 'PUT', json: { assetId, alt, focus, zoom, trim, rev } })
    .then(announceChange)

export const ACCEPTED_FILES = {
  image: '.jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif',
  video: '.mp4,.mov,.m4v,.webm,video/mp4,video/quicktime,video/webm',
}

// ── Settings (apply immediately) ─────────────────────────────────────────────

export const getSettings = () => adminRequest('/api/admin/settings')
export const saveSettings = (section, values) =>
  adminRequest(`/api/admin/settings/${section}`, { method: 'PUT', json: values })

// ── Requests for Jake (Home's "Needs you"; added from Settings) ──────────────

export const getRequests = () => adminRequest('/api/admin/requests')
export const addRequest = (text, page) =>
  adminRequest('/api/admin/requests', { method: 'POST', json: { text, page } }).then(announceChange)
export const answerRequest = (id, kind, note = '') =>
  adminRequest(`/api/admin/requests/${encodeURIComponent(id)}/answer`, { method: 'POST', json: { kind, note } }).then(announceChange)
export const removeRequest = (id) =>
  adminRequest(`/api/admin/requests/${encodeURIComponent(id)}`, { method: 'DELETE' }).then(announceChange)

// What the public pages are missing that only Jake can give (Home's triage).
export const getGaps = () => adminRequest('/api/admin/gaps').then((body) => body.gaps)
// Home's whole picture in one read: gaps, live results and each service's proof.
export const getOverview = () => adminRequest('/api/admin/gaps')
// Every result's service and whether it has the client's words, live or not (Results screen).
export const getResultFacts = () => adminRequest('/api/admin/result-facts').then((body) => body.items)
