import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const auditScript = fileURLToPath(new URL('./layout-audit.mjs', import.meta.url))
const home = (grid) => `<main class="jd-dash-grid">${grid || 'Home'}</main><aside class="jd-side" style="position:fixed;top:0;height:700px">Sidebar</aside>`

async function fixture(t, routes = {}) {
  const dir = await mkdtemp(path.join(tmpdir(), 'teamjd-layout-audit-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const server = createServer((request, response) => {
    const page = routes[request.url]
    if (page === undefined) return response.writeHead(404).end()
    const type = request.url.endsWith('.css') ? 'text/css'
      : request.url.endsWith('.js') ? 'text/javascript' : 'text/html'
    response.writeHead(200, { 'Content-Type': type }).end(type === 'text/html' ? `<!doctype html>${page}` : page)
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise((resolve) => server.close(resolve)))

  return {
    dir,
    async audit(viewports, cases, ...options) {
      const out = await mkdtemp(path.join(dir, 'run-'))
      const args = [auditScript, '--set', 'admin', '--fit-only', '--viewports', viewports, '--only', cases,
        '--base', `http://127.0.0.1:${server.address().port}`, '--out', out, ...options]
      const result = await new Promise((resolve, reject) => {
        const child = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'pipe'] })
        let output = ''
        for (const stream of [child.stdout, child.stderr]) stream.on('data', (chunk) => { output += chunk })
        child.on('error', reject)
        child.on('close', (code) => resolve({ code, output }))
      })
      const report = await readFile(path.join(out, 'results.json'), 'utf8').catch((error) => {
        if (error.code !== 'ENOENT') throw error
      })
      return { ...result, results: report && JSON.parse(report).results }
    },
  }
}

test('fails missing Home grid, editor overflow, and pending phone overlap', async (t) => {
  const editor = '<main class="jd-editor"><section class="jd-preview" style="height:1200px">Preview</section></main>'
  const phone = `<button class="jd-pending-button">Unpublished changes</button>
    <button onclick="document.querySelector('.jd-preview').hidden = false">Preview</button>
    <section hidden class="jd-preview" style="position:fixed;top:0;height:calc(100vh - 40px)">Preview</section>
    <div class="jd-mbar" style="position:fixed;bottom:0;height:80px"><button>Publish</button></div>`
  const { audit } = await fixture(t, {
    '/admin': home(), '/admin/services/competition-prep': editor, '/admin/services/posing-only': phone,
  })
  const { code, output, results } = await audit('compactReview,phone', 'admin-home,admin-services-editor,admin-phone-preview-pending')
  assert.equal(code, 1, output)
  assert.equal(results.length, 3)
  const cases = Object.fromEntries(results.map((result) => [result.scenario, result]))
  assert.match(cases['admin-home'].error, /missing: \.jd-hub-grid/)
  assert.equal(cases['admin-services-editor'].findings[0].check, 'viewport-fit')
  assert.equal(cases['admin-phone-preview-pending'].findings[0].check, 'viewport-fit')
  assert.equal(cases['admin-phone-preview-pending'].metrics.viewportOverflow, 40)
})

test('fails a hidden or underfilled Home grid', async (t) => {
  const routes = { '/admin': home('<div class="jd-hub-grid" style="height:620px;opacity:0">Cards</div>') }
  const { audit } = await fixture(t, routes)
  const hidden = await audit('compactReview', 'admin-home')
  assert.equal(hidden.code, 1, hidden.output)
  assert.match(hidden.results[0].error, /hidden: \.jd-hub-grid/)

  routes['/admin'] = home('<div class="jd-hub-grid" style="height:612px">Cards</div>')
  const underfilled = await audit('compactReview', 'admin-home')
  assert.equal(underfilled.code, 1, underfilled.output)
  assert.equal(underfilled.results[0].findings[0].check, 'viewport-fill')
  assert.equal(underfilled.results[0].metrics.viewportGap, 80)
})

test('fails a requested scenario that was mistyped or excluded by the viewport filter', async (t) => {
  const { audit } = await fixture(t)
  const unknown = await audit('compactReview', 'admin-home,admin-missing')
  assert.equal(unknown.code, 1, unknown.output)
  assert.match(unknown.output, /Missing audit cases.*admin-missing/)

  const excluded = await audit('phone', 'admin-phone-preview-pending,admin-home')
  assert.equal(excluded.code, 1, excluded.output)
  assert.match(excluded.output, /Missing audit cases.*admin-home/)
})

test('fails a different Vite asset reference or different CSS at the expected URL', async (t) => {
  const script = '/assets/index-reviewA1.js'
  const style = '/assets/index-reviewB2.css'
  const references = `<script type="module" src="${script}"></script><link rel="stylesheet" href="${style}">`
  const routes = {
    '/admin': references + home('<div class="jd-hub-grid" style="height:692px">Cards</div>'),
    '/admin/services/competition-prep': references.replace(style, '/assets/index-staleC3.css'),
    [script]: 'export {}',
    [style]: 'body { color: red; }',
  }
  const { audit, dir } = await fixture(t, routes)
  await mkdir(path.join(dir, 'assets'))
  const index = path.join(dir, 'index.html')
  await Promise.all([
    writeFile(index, references),
    writeFile(path.join(dir, script), routes[script]),
    writeFile(path.join(dir, style), 'body { color: blue; }'),
  ])

  const { code, output, results } = await audit('compactReview', 'admin-home,admin-services-editor', '--expect-build', index)
  assert.equal(code, 1, output)
  const cases = Object.fromEntries(results.map((result) => [result.scenario, result]))
  assert.match(cases['admin-home'].error, /index-reviewB2\.css differs from the local build/)
  assert.match(cases['admin-services-editor'].error, /Preview build mismatch: .*served .*index-staleC3\.css/)
})
