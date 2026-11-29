const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const vm = require('node:vm')

const source = fs.readFileSync('lib/demoGame.ts', 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const moduleBox = { exports: {} }
vm.runInNewContext(compiled, { module: moduleBox, exports: moduleBox.exports })
const { INITIAL_DEMO_STATE, normalizeDemoState, buyDemoItem, equipDemoItem, awardDemoMission, setDemoBaseTheme, demoAchievements, setDemoAvatar, demoAvatarById, toggleDemoSound, demoGuideStep } = moduleBox.exports

assert.equal(normalizeDemoState(null).coins, 0)
assert.equal(normalizeDemoState({}).coins, 0)
assert.equal(normalizeDemoState({ coins: -50, owned: ['robot', 'fake', 'robot'], equipped: { companion: 'robot', head: 'robot' } }).coins, 0)
const safe = normalizeDemoState({ coins: 12000, owned: ['robot', 'robot'], equipped: { companion: 'robot', head: 'robot' } })
assert.equal(safe.coins, 9999)
assert.deepEqual(Array.from(safe.owned), ['robot'])
assert.equal(safe.equipped.companion, 'robot')
assert.equal(safe.equipped.head, undefined)

const fundedState = { ...INITIAL_DEMO_STATE, coins: 4000 }
const bought = buyDemoItem(fundedState, 'robot')
assert.equal(bought.coins, 1600)
assert.ok(bought.owned.includes('robot'))
assert.equal(bought.equipped.companion, 'robot')
assert.equal(buyDemoItem(bought, 'robot'), bought)
assert.equal(buyDemoItem({ ...INITIAL_DEMO_STATE, coins: 10 }, 'robot').coins, 10)
assert.equal(equipDemoItem(INITIAL_DEMO_STATE, 'robot'), INITIAL_DEMO_STATE)
const withFox = buyDemoItem(bought, 'fox')
assert.equal(withFox.equipped.companion, 'fox')
assert.equal(equipDemoItem(withFox, 'robot').equipped.companion, 'robot')
const missionAward = awardDemoMission(INITIAL_DEMO_STATE, 'session-1', 8, 65, '2026-08-24T10:00:00.000Z')
assert.equal(missionAward.reward, 80)
assert.equal(missionAward.state.coins, 80)
assert.deepEqual(Array.from(missionAward.state.rewardedSessions), ['session-1'])
assert.equal(missionAward.state.missionHistory.length, 1)
assert.equal(missionAward.state.missionHistory[0].correct, 8)
assert.equal(missionAward.state.missionHistory[0].xp, 65)
assert.equal(missionAward.state.missionHistory[0].reward, 80)
const duplicateAward = awardDemoMission(missionAward.state, 'session-1', 10)
assert.equal(duplicateAward.reward, 0)
assert.equal(duplicateAward.state, missionAward.state)
assert.equal(setDemoBaseTheme(INITIAL_DEMO_STATE, 'forest').baseTheme, 'forest')
assert.equal(setDemoBaseTheme(INITIAL_DEMO_STATE, 'invalid'), INITIAL_DEMO_STATE)
assert.equal(normalizeDemoState({ coins: 1, baseTheme: 'invalid' }).baseTheme, 'space')
const themed = setDemoBaseTheme(setDemoBaseTheme(setDemoBaseTheme(INITIAL_DEMO_STATE, 'space'), 'forest'), 'arcade')
assert.equal(themed.visitedThemes.length, 3)
assert.equal(demoAchievements(themed).find((item) => item.id === 'decorator').unlocked, true)
assert.equal(demoAchievements(missionAward.state).find((item) => item.id === 'first-mission').unlocked, true)

const freshAchievements = demoAchievements(INITIAL_DEMO_STATE)
assert.equal(freshAchievements.length, 24)
assert.equal(freshAchievements.find((item) => item.id === 'first-boss').unlocked, false)
const expandedAchievements = demoAchievements(themed, {
  totalMissions: 250,
  streakDays: 60,
  level: 15,
  bossWins: 5,
  bossSubjectsDefeated: 5,
  perfectBossWins: 1,
  clearedBossTerms: 1,
})
assert.equal(expandedAchievements.length, 24)
for (const id of ['missions-250', 'streak-60', 'level-15', 'first-boss', 'boss-five-wins', 'boss-perfect', 'boss-five-subjects', 'boss-clear-term']) {
  assert.equal(expandedAchievements.find((item) => item.id === id).unlocked, true, `${id} should unlock`)
}

assert.equal(setDemoAvatar(INITIAL_DEMO_STATE, 'ninja').avatarId, 'ninja')
assert.equal(setDemoAvatar(INITIAL_DEMO_STATE, 'invalid'), INITIAL_DEMO_STATE)
assert.equal(normalizeDemoState({ coins: 1, avatarId: 'invalid' }).avatarId, 'astronaut')
assert.equal(demoAvatarById('scientist').icon, '🧑‍🔬')
assert.equal(INITIAL_DEMO_STATE.soundEnabled, false)
assert.equal(toggleDemoSound(INITIAL_DEMO_STATE).soundEnabled, true)
assert.equal(normalizeDemoState({ coins: 1, soundEnabled: 'yes' }).soundEnabled, false)
assert.equal(demoGuideStep(INITIAL_DEMO_STATE).id, 'first-mission')
assert.equal(demoGuideStep(missionAward.state).id, 'reach-level-2')
assert.equal(demoGuideStep(missionAward.state, 2).id, 'first-item')
const equippedState = ['headphones', 'robot', 'sparkles'].reduce((state, itemId) => buyDemoItem(state, itemId), { ...missionAward.state, coins: 4000 })
assert.equal(demoGuideStep(equippedState, 2).id, 'themes')

console.log('Demo game economy audit passed.')
