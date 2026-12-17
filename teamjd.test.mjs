import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkFiles, inspect, verify, validateScope } from './teamjd.mjs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const source = process.env.TEAMJD_SOURCE
const sample = {root:'/candidate',ref:'feature/landing-redesign',head:'a',inputs:'b'}
for (const key of Object.keys(sample)) {
  test('refuse changed '+key, () => {
    assert.throws(() => verify({...sample,[key]: key==='ref'?'main':'other'},sample), /candidate drift/)
  })
}
test('missing pin cannot pass', () => assert.throws(()=>verify(sample,null)))
test('unknown route cannot pass', () => assert.throws(()=>inspect(root,'unknown'),/choose/))
for (const route of ['home','results']) {
  test('pilot overlay '+route, {skip: !source}, () => {
    const ok = inspect(source,route)
    const launch = env => spawnSync(process.execPath,['teamjd.mjs',route],{cwd:root,env,encoding:'utf8'})
    const good = launch(process.env)
    assert.equal(good.status,0,good.stderr)
    assert.ok(good.stdout.includes(ok.inputs))
    const wrong = launch({...process.env,TEAMJD_SOURCE:''})
    assert.equal(wrong.status,2)
    assert.ok(wrong.stderr.includes(ok.head))
    assert.doesNotMatch(wrong.stdout,/REVIEW ONLY|review:cms/)
    const unpinned = launch({...process.env,TEAMJD_HANDOFF:''})
    assert.equal(unpinned.status,2)
    assert.match(unpinned.stderr,/missing review handoff/)
    if (route==='results') assert.throws(()=>checkFiles(root,route),/ENOENT|missing/)
  })
}
test('reject missing, stale and mismatched Notion scope', () => {
  assert.throws(()=>validateScope({time:Date.now()},'home'),/scope/)
  assert.throws(()=>validateScope({time:0},'results'),/expired/)
  if (source) {
    const h = JSON.parse(readFileSync(process.env.TEAMJD_HANDOFF))
    assert.throws(()=>validateScope({...h,change:{...h.change,status:'Done'}},'results'),/scope/)
    assert.throws(()=>validateScope({...h,delivery:{...h.delivery,source:'main'}},'home'),/scope/)
  }
})

test('incomplete CMS inputs fail even on the named revision', {skip: !source}, () => {
  const without = (target,replacement) => (_,file) => file===target ? Buffer.from(replacement) : readFileSync(source+'/'+file)
  assert.throws(()=>checkFiles(source,'results',without('site/package.json',
    '{"scripts":{"build":"cd client && npm run build"}}')),/CMS verification/)
  assert.throws(()=>checkFiles(source,'results',without('site/tools/ui-audit/scenarios.mjs',
    "id: 'admin-results-phone-actions'")),/incomplete phone scenario/)
})
