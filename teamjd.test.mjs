import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkFiles, inspect, verify, validateScope, verifyCandidateBranch } from './teamjd.mjs'
import { execFileSync, spawnSync } from 'node:child_process'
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
test('only the two explicitly named review branches are candidates', () => {
  for (const ref of ['feature/landing-redesign','feature/public-image-placement']) verifyCandidateBranch(ref)
  for (const ref of ['main','dev','staging','feature/unapproved','']) {
    assert.throws(()=>verifyCandidateBranch(ref),/not a named review candidate/)
  }
})
test('the other approved branch cannot substitute for an exact source pin', () => {
  assert.throws(()=>verify({...sample,ref:'feature/public-image-placement'},sample),/candidate drift: ref/)
})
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

test('incomplete CMS inputs fail even on the named revision', () => {
  const without = (target,replacement) => (_,file) => file===target ? Buffer.from(replacement) : readFileSync((source || root)+'/'+file)
  assert.throws(()=>checkFiles(source,'results',without('site/package.json',
    '{"scripts":{"build":"cd client && npm run build"}}')),/CMS verification/)
  assert.throws(()=>checkFiles(source,'results',without('site/tools/ui-audit/scenarios.mjs',
    "id: 'admin-results-phone-actions'")),/incomplete phone scenario/)
})

const cold = route => spawnSync(process.execPath,['teamjd.mjs',route],{
  cwd:root, encoding:'utf8', env:{PATH:process.env.PATH, HOME:process.env.HOME}
})
for (const route of ['home','results']) {
  test('cold candidate startup '+route, {skip: !!source}, () => {
    const run = cold(route)
    assert.equal(run.status,0,run.stderr)
    assert.match(run.stdout,/PASS: input check only/)
    assert.match(run.stdout,/directly in Notion/)
    assert.match(run.stdout,route==='home' ? /teamjd-brand/ : /No design skill for a behavior fix/)
    assert.match(run.stdout,route==='home' ? /Jake’s live site/ : /admin-results-phone-actions/)
  })
}

test('an explicit missing handoff never falls back to a local pin', () => {
  const run = spawnSync(process.execPath,['teamjd.mjs','home'],{
    cwd:root,encoding:'utf8',env:{PATH:process.env.PATH,HOME:process.env.HOME,TEAMJD_HANDOFF:'/dev/null/unavailable'}
  })
  assert.equal(run.status,2)
  assert.match(run.stderr,/STOP: .*unavailable/)
  assert.equal(run.stdout,'')
})

test('clean HEAD inputs cannot substitute for missing local references', () => {
  const cwd = source || root
  const git = (...args) => execFileSync('git',args,{cwd,stdio:['ignore','pipe','pipe']})
  const head = git('rev-parse','HEAD').toString().trim()
  const live = inspect(cwd,'results')
  assert.equal(live.head,head)
  const tracked = new Set(git('ls-tree','-r','--name-only',head).toString().split('\n'))
  const readCommitted = (_,file) => {
    if (!tracked.has(file)) throw Error('missing committed input '+file)
    return git('show',head+':'+file)
  }
  if (!tracked.has('site/docs/redesign/CMS-SPEC.md')) {
    assert.throws(()=>checkFiles(cwd,'results',readCommitted),/missing committed input site\/docs\/redesign\/CMS-SPEC.md/)
  }
  // Even when all references eventually land, equal bytes cannot authorize a different path.
  assert.throws(()=>verify({...live,root:live.root+'-clean'},live),/candidate drift: root/)
})

test('expired scope fails even when the task identities match', () => {
  const delivery = {id:'4285192f0b21810dbec8e0fb1e31ab99',status:'In Progress',source:sample.ref,notes:'review'}
  const project = {id:'3895192f0b2181cc82bcc6cd3b830d12',status:'Waiting',delivery:delivery.id}
  validateScope({time:Date.now(),project,delivery},'home')
  assert.throws(()=>validateScope({time:Date.now()-3600001,project,delivery},'home'),/expired/)
})
