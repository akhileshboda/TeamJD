// Every real photo the site can use, and which pages use it. Run it before designing a page, so the
// page starts from what exists and never repeats a photo another page shows (PAGE-PLAYBOOK.md).
//
//   node docs/redesign/tools/photos.mjs                 # table: unused photos, then each page's
//   node docs/redesign/tools/photos.mjs --page About    # only photos About uses, and where else they appear
//   node docs/redesign/tools/photos.mjs --sheet out/    # also download the unused ones and lay a numbered
//                                                       # contact sheet (out/unused.jpg) to pick from
//
// Run from site/. Sources: the CMS media library and results (data/ui-audit/cms.json, the sandbox copy),
// the built-in assets (data/asset-manifest.json), photo spots (server/services/mediaSlots.js), and every
// photo named in client/src. A component's page comes from its folder (components/home → Home).
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const args = process.argv.slice(2)
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null }
const onlyPage = flag('--page')
const sheetDir = flag('--sheet')

const R2 = 'https://jake-site-assets.akhileshboda.com'
const cms = JSON.parse(fs.readFileSync('data/ui-audit/cms.json', 'utf8'))
const manifest = JSON.parse(fs.readFileSync('data/asset-manifest.json', 'utf8'))
const slots = await Promise.resolve(require(path.resolve('server/services/mediaSlots.js')).listSlotDefinitions())

// photo id: the file's base name for library photos, the key for built-in assets
const idOf = (s) => path.basename(String(s)).replace(/\?.*$/, '').replace(/\.(webp|jpe?g|png)$/i, '')
const photos = new Map()
const add = (id, url, kind) => { if (!photos.has(id)) photos.set(id, { id, url, kind, uses: [] }) }
for (const m of cms.media || []) if (m.kind === 'image') add(idOf(m.url), m.url, 'library')
const assets = manifest.assets || manifest
for (const [key, a] of Object.entries(assets)) if (/\.(jpe?g|png|webp)$/i.test(a.path || a.name || '') || /photo|gallery|jake|client/.test(key)) add(key, `/api/assets/${key}`, 'built-in')
const use = (id, page, where) => { if (photos.has(id)) photos.get(id).uses.push({ page, where }) }

// client code: any photo id named in a component or page
const pageOfFile = (f) => {
  const rel = path.relative('client/src', f)
  const comp = rel.match(/^components\/(home|about|contact|results|services)\//)
  if (comp) return comp[1][0].toUpperCase() + comp[1].slice(1)
  const pg = rel.match(/^pages\/([A-Za-z]+)\.jsx$/)
  return pg ? pg[1].replace(/Page$/, '') : 'Shared'
}
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])
for (const f of walk('client/src').filter((f) => /\.jsx?$/.test(f) && !/\.test\./.test(f) && !f.includes('/admin/'))) {
  const src = fs.readFileSync(f, 'utf8')
  // only quoted names and paths ('posing', /assets/posing, posing.webp), never the same word in prose
  for (const id of photos.keys()) {
    const esc = id.replace(/[-]/g, '\\-')
    if (new RegExp(`['"\`/]${esc}(?=['"\`.?])`).test(src)) use(id, pageOfFile(f), path.relative('client/src', f))
  }
}
// photo spots' default photos (what shows until Jake replaces them)
for (const s of slots) if (s.defaultPath || s.defaultKey) use(idOf(s.defaultPath || s.defaultKey), s.page, `spot ${s.id}`)
// results: featured ones show on Home's strip; all show on Results
for (const r of cms.collections.results || []) {
  const v = r.live || r.published || r.draft || {}
  const id = idOf(v.image?.src || cms.media?.find((m) => m.id === v.image?.assetId)?.url || '')
  use(id, 'Results', `result ${r.id}`)
  if (v.featured) use(id, 'Home', `result ${r.id} (featured strip)`)
}

const pagesOf = (p) => [...new Set(p.uses.map((u) => u.page))]
const list = [...photos.values()]
const unused = list.filter((p) => !p.uses.length)
const repeats = list.filter((p) => pagesOf(p).filter((x) => x !== 'Results').length > 1)

if (onlyPage) {
  const mine = list.filter((p) => pagesOf(p).includes(onlyPage))
  console.log(`${onlyPage}: ${mine.length} photos`)
  for (const p of mine) {
    const elsewhere = pagesOf(p).filter((x) => x !== onlyPage)
    console.log(`${elsewhere.length ? 'REPEAT ' : '       '}${p.id}  ${elsewhere.length ? `also on ${elsewhere.join(', ')}` : ''}`)
  }
} else {
  console.log(`${list.length} photos: ${unused.length} unused, ${repeats.length} on more than one page (Results aside)\n`)
  console.log('UNUSED'); for (const p of unused) console.log(`  ${p.kind.padEnd(8)} ${p.id}`)
  console.log('\nON MORE THAN ONE PAGE'); for (const p of repeats) console.log(`  ${p.id}  ${pagesOf(p).join(', ')}`)
}

if (sheetDir) {
  fs.mkdirSync(sheetDir, { recursive: true })
  const lib = unused.filter((p) => p.kind === 'library')
  lib.forEach((p, i) => {
    const file = path.join(sheetDir, `${String(i).padStart(2, '0')}.img`)
    if (!fs.existsSync(file)) execFileSync('curl', ['-s', '-o', file, p.url.startsWith('http') ? p.url : R2 + p.url])
  })
  fs.writeFileSync(path.join(sheetDir, 'index.txt'), lib.map((p, i) => `${String(i).padStart(2, '0')} ${p.id}`).join('\n') + '\n')
  execFileSync('python3', ['-I', '-c', `
import glob, os
from PIL import Image, ImageDraw
d = ${JSON.stringify(sheetDir)}
fs = sorted(glob.glob(os.path.join(d, '[0-9][0-9].img')))
W, H, cols = 200, 270, 8
o = Image.new('RGB', (cols * W, ((len(fs) + cols - 1) // cols) * H), 'white')
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB'); im.thumbnail((W, H - 20))
    o.paste(im, ((i % cols) * W + (W - im.size[0]) // 2, (i // cols) * H))
    ImageDraw.Draw(o).text(((i % cols) * W + 4, (i // cols) * H + H - 16), os.path.basename(f)[:2], fill='black')
o.save(os.path.join(d, 'unused.jpg'), quality=80)
`])
  console.log(`\ncontact sheet: ${path.join(sheetDir, 'unused.jpg')} (numbers in ${path.join(sheetDir, 'index.txt')})`)
}
