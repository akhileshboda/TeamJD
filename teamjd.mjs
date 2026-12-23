// Team JD pilot. Inspect files and Git only. Never import or run candidate code.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, realpathSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const branch = 'feature/landing-redesign'
// The image-placement follow-up was explicitly authorized on 23 December. Both candidates still
// require their own exact private source pin; accepting a branch name never substitutes for it.
const candidateBranches = new Set([branch, 'feature/public-image-placement'])
export function verifyCandidateBranch(ref) {
  check(candidateBranches.has(ref), 'not a named review candidate branch: '+(ref || 'detached'))
}
const git = (cwd, ...args) => execFileSync('git', ['--no-optional-locks', '-C', cwd, ...args],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
function check(ok, why) { if (!ok) throw Error(why) }
function bytes(root, file) {
  const path = resolve(root, file)
  check(realpathSync(path) === path && !relative(root, path).startsWith('..'), 'unexpected path ' + file)
  const data = readFileSync(path)
  check(data.length, 'empty ' + file)
  return data
}
const shared = ['teamjd.mjs','CLAUDE.md','site/CLAUDE.md','docs/TEAMJD-REVIEW.md','site/docs/design-system/SOURCES.md',
  '.claude/skills/layout-audit/SKILL.md','AGENTS.md','site/AGENTS.md','site/package.json','site/client/package.json',
  'site/tools/ui-audit/serve.sh','site/docs/redesign/CORRECTIONS.md','site/docs/redesign/tools/build.sh']
const routes = {
  home: ['.claude/skills/breakpoint-pass/SKILL.md','docs/redesign/BRIEF.md','docs/redesign/SITE-DIRECTION.md','docs/redesign/PAGE-PLAYBOOK.md',
    '.claude/skills/teamjd-brand/SKILL.md','client/src/pages/Home.jsx','client/src/components/home/HomeHero.jsx',
    'client/src/styles/globals.css','client/src/styles/nav-glass.css','client/src/components/home/Framed.jsx',
    'client/src/styles/home.css','client/src/styles/home-tablet.css','client/src/styles/home-phone.css'],
  results: ['docs/redesign/CMS-SPEC.md','docs/redesign/approved/README.md','docs/redesign/approved/cms-home.html',
    'docs/redesign/approved/cms-results-toolbar-390.jpg','client/src/admin/AdminShell.jsx',
    'client/src/admin/components/ListToolbar.jsx','client/src/admin/sections/ResultsSection.jsx',
    'client/src/admin/AdminApp.jsx','client/src/admin/shell.css','client/src/admin/release-polish.css',
    'client/src/admin/admin.css','client/src/admin/screens.css','tools/ui-audit/scenarios.mjs','tools/ui-audit/layout-audit.mjs']
}

export function inspect(root, route) {
  check(Object.hasOwn(routes,route), 'choose home or results')
  root = realpathSync(root)
  const ref = git(root,'branch','--show-current')
  const head = git(root,'rev-parse','HEAD')
  const label = root+' '+(ref || 'detached')+' '+head
  verifyCandidateBranch(ref)
  check(git(root,'rev-parse','--show-toplevel') === root, label+' is not its worktree root')
  check(git(here,'worktree','list','--porcelain').split('\n\n').some(record =>
    record.startsWith('worktree '+root+'\nHEAD '+head+'\nbranch refs/heads/'+ref)), 'unregistered candidate '+label)
  const changes = git(root,'status','--porcelain=v1','--untracked-files=normal').split('\n').filter(Boolean)
  const untracked = changes.filter(line=>line.startsWith('??')).length
  return {root,ref,head,inputs:checkFiles(root,route), trackedChanges:changes.length-untracked, untrackedEntries:untracked}
}

export function checkFiles(root, route, read = bytes) {
  const hash = createHash('sha256')
  for (const path of [...shared,...routes[route].map(p=>'site/'+p)]) {
    const data = read(root,path)
    hash.update(path+'\0'+data.length+'\0').update(data)
  }
  const scripts = JSON.parse(read(root,'site/package.json')).scripts
  check(scripts.build === 'cd client && npm run build' && JSON.parse(read(root,'site/client/package.json')).scripts.build === 'vite build',
    'missing or changed client build')
  if (route === 'results') {
    const key = 'admin-results-phone-actions'
    const review = scripts['review:cms'] || ''
    check(review.startsWith('bash docs/redesign/tools/build.sh && node tools/ui-audit/layout-audit.mjs ') &&
      review.includes('--expect-build dist/index.html') &&
      review.match(/--only (\S+)/)?.[1].split(',').includes(key), 'missing or changed CMS verification')
    const scenario = read(root,'site/tools/ui-audit/scenarios.mjs').toString().split("id: '"+key+"'")[1]?.split('id: ')[0]
    check(scenario && /trigger\.click\(\)[\s\S]*'Cancel'[\s\S]*\.click\([\s\S]*state: 'hidden'[\s\S]*trigger\.click\(\)/.test(scenario),
      'missing or incomplete phone scenario')
  }
  return hash.digest('hex')
}

export function verify(found, pin) {
  for (const key of ['root','ref','head','inputs']) check(found[key] === pin?.[key], 'candidate drift: '+key)
}

// This pilot has fixed ticket identities. A new milestone needs a new mapping.
export function validateScope({time,project,delivery,change}, route) {
  check(Date.now()>=time && Date.now()-time<3600000, 'refresh expired Notion handoff')
  check(project?.id==='3895192f0b2181cc82bcc6cd3b830d12' && project.status==='Waiting' &&
    delivery?.id==='4285192f0b21810dbec8e0fb1e31ab99' && project.delivery===delivery.id &&
    delivery.status==='In Progress' && delivery.source?.includes(branch) && delivery.notes &&
    (route==='home' || (change?.id==='4285192f0b21811e9ad2d5c2b474d8c0' &&
    change.status==='Testing' && change.checks && delivery.children?.includes(change.id))),
    'missing or conflicting task scope')
}

function run(route) {
  // A review harness may inspect an explicitly pinned sibling. It can never authorize edits there.
  const overlay = process.env.TEAMJD_SOURCE
  const current = git(here,'branch','--show-current')
  if (overlay) check(current === 'docs/teamjd-routing', 'review override unavailable from '+current)
  bytes(here,'site/docs/design-system/SOURCES.md')
  const found = inspect(overlay || here,route)

  const receipt = process.env.TEAMJD_HANDOFF
  if (receipt) {
    const handoff = JSON.parse(readFileSync(receipt,'utf8'))
    verify(found,handoff[route])
    validateScope(handoff,route)
  } else {
    check(!overlay, 'missing review handoff')
    // Source identity persists only while every pinned field matches. Never cache scope.
    const pin = JSON.parse(bytes(found.root,'.cache/teamjd-source.json'))
    verify(found,pin[route])
  }
  console.log('Local source only. Read the project, delivery and matching change directly in Notion via site/AGENTS.md. Stop on missing access or conflict. Cite live page IDs, statuses and a current acceptance detail.')
  console.log('Review only. No edits, approval, browser proof or deployment implied.')
  console.log('Product candidate (including required local inputs):',JSON.stringify(found))
  if (overlay) console.log('This directory is a documentation overlay only. Local app files here are out of scope. Use the verified candidate inputs below.')
  console.log('Verified in product checkout:',routes[route].join(', '))
  const design = bytes(here,'site/docs/design-system/SOURCES.md').toString()
  const section = route==='home' ? 'Public site' : 'Dashboard'
  const guidance = design.split('## '+section+'\n')[1]?.split('\n## ')[0]
  check(guidance, 'design section missing')
  console.log('Design authority from site/docs/design-system/SOURCES.md:', guidance)
  if (route==='results') {
    const line = bytes(here,'site/docs/redesign/CORRECTIONS.md').toString().split('\n')
      .find(l=>l.includes('admin-results-phone-actions'))
    check(line, 'interaction check missing')
    console.log('Interaction source in CORRECTIONS.md:',line)
    console.log('Candidate site/package.json review:cms:',JSON.parse(bytes(found.root,'site/package.json')).scripts['review:cms'])
  } else {
    console.log('Tool notes:',design.split('## Tools')[1])
  }
  const entry = bytes(here,'site/AGENTS.md').toString()
  const skill = entry.split('\n').find(l=>l.startsWith(route==='home'?'- **Public page':'- **Behavior or backend'))
  check(skill, 'missing skill guidance')
  console.log('Applicable skill policy:',skill)
  console.log('PASS: input check only.')
  console.log('Report scope/status, candidate and local changes, design reference and CSS token file, skill and the exact first interaction with expected outcome.')
  console.log(route==='home' ? 'Include photo eligibility and historical preview tooling conflicts.' :
    'Include tap sequence and adjacent regression. Verify before assuming an outstanding defect.')
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv[2] === 'inspect') {
      // Lead-only comparison output. No mutation and no PASS.
      console.log(JSON.stringify({home:inspect(here,'home'),results:inspect(here,'results')},null,2))
    } else run(process.argv[2])
  } catch (err) {
    console.error('STOP: '+err.message+'. No switching, editing, guessed commands or fallback to main. Report the missing authority.')
    process.exitCode = 2
  }
}
