const assert = require('node:assert/strict')
const fs = require('node:fs')
const { generateGeographyLongTermVariant } = require('../lib/geographyLongTermVariants.ts')
const { semanticQuestionSignature } = require('../lib/questionAntiRepeat.ts')

const generator = fs.readFileSync('lib/cartographyQuestionGenerators.ts', 'utf8')
const router = fs.readFileSync('lib/curriculumQuestionGenerator.ts', 'utf8')
const session = fs.readFileSync('components/GeographyMapsSession.tsx', 'utf8')
const activeBankDepth = {}

for (const skillId of ['G01S01', 'G01S02', 'G01S03', 'G01S04']) {
  const block = generator.match(new RegExp(`${skillId}: \\[([\\s\\S]*?)\\n  \\],`))
  assert.ok(block, `Missing cartography bank for ${skillId}`)
  const promptCount = (block[1].match(/prompt:/g) || []).length
  assert.ok(promptCount >= 8, `${skillId} needs at least 8 distinct question structures; found ${promptCount}`)
  const skill = { id: skillId, name: skillId, generator_key: 'cartography' }
  const signatures = new Set()
  for (let difficulty = 1; difficulty <= 5; difficulty += 1) {
    const levelSignatures = new Set()
    for (let seed = 0; seed < 256; seed += 1) {
      const question = generateGeographyLongTermVariant(skill, difficulty, seed)
      assert.ok(question, `${skillId} must generate a question for difficulty ${difficulty}`)
      assert.equal(new Set(question.options).size, 4, `${skillId} has duplicate or missing options`)
      assert.ok(question.options[question.answerIndex] && question.solution.trim(), `${skillId} has no answer or explanation`)
      const signature = semanticQuestionSignature(question.prompt)
      signatures.add(signature)
      levelSignatures.add(signature)
    }
    assert.ok(levelSignatures.size >= (difficulty === 5 ? 4 : 9), `${skillId} has too little variety at difficulty ${difficulty}`)
  }
  assert.ok(signatures.size >= 18, `${skillId} needs at least 18 distinct exercises in the active bank; found ${signatures.size}`)
  activeBankDepth[skillId] = signatures.size
}

assert.match(router, /skill\.id\.startsWith\('G01'\)/, 'G01 must route through the dedicated cartography generator')
assert.match(router, /generateCartographyQuestion/, 'Curriculum router must call the cartography generator')
assert.match(session, /recentTemplates\.current/, 'Cartography session must retain recent prompt templates')
assert.match(session, /attempt < 64/, 'Cartography session must retry deeply when a recent template repeats')
assert.match(session, /HISTORY = 400/, 'Cartography repeat protection must include broad cross-session history')
assert.doesNotMatch(session, /generated\s*\?\?=\s*generateCurriculumQuestion/, 'Cartography must not knowingly fall back to a repeated prompt')

console.log(JSON.stringify({ activeBankDepth, minimumPerSkill: 18, recentHistoryLimit: 400 }, null, 2))
