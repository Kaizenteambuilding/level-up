const { spawnSync } = require('node:child_process')
const { version } = require('../package.json')

const npm = process.env.npm_execpath
if (!npm) throw new Error('Run this suite with npm run verify')

const audits = [
  'audit:questions',
  'audit:question-quality',
  'audit:distractor-quality',
  'scripts/audit-math-operations-semantics.cjs',
  'scripts/audit-m01-order-semantics.cjs',
  'scripts/audit-m14-sampling-recurrence.cjs',
  'scripts/audit-m15-laplace-recurrence.cjs',
  'scripts/audit-m15-events-recurrence.cjs',
  'scripts/audit-m15-favorable-recurrence.cjs',
  'scripts/audit-m15-random-experiments-recurrence.cjs',
  'scripts/audit-m04-integer-recurrence.cjs',
  'scripts/audit-m13-graph-recurrence.cjs',
  'scripts/audit-m14-graphs-recurrence.cjs',
  'scripts/audit-m14-variable-recurrence.cjs',
  'scripts/audit-m14-frequency-recurrence.cjs',
  'scripts/audit-playability-blockers.cjs',
  'scripts/audit-practice-antirepeat.cjs',
  'scripts/audit-course-year-simulation.cjs',
  'audit:multi-subject-curriculum',
  'audit:multi-subject-rotation',
  'scripts/audit-explorer-community.cjs',
  'audit:active-subject-plans',
  'audit:language-generators',
  'scripts/audit-spanish-words-depth.cjs',
  'scripts/audit-spanish-upper-course-depth.cjs',
  'scripts/audit-english-conversation-depth.cjs',
  'scripts/audit-geology-course-depth.cjs',
  'scripts/audit-science-investigation-course-depth.cjs',
  'scripts/audit-science-life-course-depth.cjs',
  'scripts/audit-science-health-course-depth.cjs',
  'scripts/audit-geography-course-depth.cjs',
  'scripts/audit-geography-semantic-antirepeat.cjs',
  'scripts/audit-session-antirepeat.cjs',
  'scripts/audit-antirepeat-real-regressions.cjs',
  'scripts/audit-spanish-reading-depth.cjs',
  'scripts/audit-history-course-depth.cjs',
  'audit:knowledge-generators',
  'audit:multi-subject-diversity',
  'audit:english-terminal-variety',
  'scripts/audit-english-terminal-course-depth.cjs',
  'audit:english-listening-quality',
  'audit:world-zones',
  'audit:practice-skill-scope',
  'audit:session-switching',
  'audit:adaptive-engine',
  'audit:fresh-player-adaptive',
  'audit:parent-insights',
  'audit:parent-multi-subject',
  'audit:mission-recap',
  'audit:mission-feedback',
  'audit:curriculum-insights',
  'audit:curriculum-plan',
  'audit:migrations',
  'audit:security-definer',
  'audit:runtime',
  'audit:release',
  'audit:math-feedback-regression',
  'audit:science-investigation-variety',
  'audit:cartography-variety',
  'audit:geography-physical-variety',
  'audit:history-ancient-variety',
  'audit:demo-game',
  'audit:boss-progression',
  'audit:shop-economy',
  'audit:game-progression',
  'audit:demo-navigation',
  'audit:onboarding',
  'audit:academic-next-step',
  'audit:practice-resilience',
  'audit:practice-antirepeat',
  'audit:null-safe-session-modes',
  'audit:expedition-history',
  'audit:game-preferences',
  'audit:weekly-quests',
  'audit:mission-cadence',
  'audit:player-daily-cadence',
  'audit:return-loop',
  'audit:daily-return-summary',
  'audit:daily-mission-server-guard',
  'audit:xp-commit',
  'audit:game-summary',
  'audit:adult-onboarding',
  'audit:game-sync-resilience',
  'audit:baseline',
  'audit:product-resilience',
]

function run(args) {
  console.log('\n> ' + args.join(' '))
  const result = spawnSync(process.execPath, args, { stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

run([npm, 'run', 'lint'])
for (const audit of audits) {
  run(audit.startsWith('audit:') ? [npm, 'run', audit] : [audit])
}

const sha = process.env.GITHUB_SHA || '0123456789abcdef0123456789abcdef01234567'
const health = { status: 'ok', service: 'level-up', version, deployment: sha.slice(0, 7) }
run(['scripts/verify-production-health.cjs', JSON.stringify(health), sha])
run([npm, 'run', 'build'])
run([npm, 'audit', '--omit=dev', '--audit-level=high'])
