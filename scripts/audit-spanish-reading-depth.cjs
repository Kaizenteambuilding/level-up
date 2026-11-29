const fs = require('node:fs')
const ts = require('typescript')

function load(path) {
  const source = fs.readFileSync(path, 'utf8')
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  const mod = { exports: {} }
  new Function('exports','module','require',compiled)(mod.exports, mod, require)
  return mod.exports
}

const generated = load('lib/spanishReadingGenerated.ts')
const { semanticQuestionSignature } = load('lib/questionAntiRepeat.ts')
const expectedSkills = ['L01S01','L01S02','L01S03','L01S04','L06S04']
const failures = []
let uniquePrompts = 0

const minimumPassagesPerSkill = 28
const minimumPromptsPerSkill = minimumPassagesPerSkill * 4
if (generated.spanishReadingGeneratedScenarioCount() < minimumPassagesPerSkill * expectedSkills.length) failures.push(`only_${generated.spanishReadingGeneratedScenarioCount()}_scenarios`)
for (const skillId of expectedSkills) {
  if (!generated.spanishReadingGeneratedSkillIds().includes(skillId)) failures.push(`${skillId}:missing_skill`)
  const expectedPassages = generated.spanishReadingGeneratedPassageCount(skillId)
  const expectedPrompts = generated.spanishReadingGeneratedPromptCount(skillId)
  if (expectedPassages < minimumPassagesPerSkill) failures.push(`${skillId}:only_${expectedPassages}_passages`)
  if (expectedPrompts < minimumPromptsPerSkill) failures.push(`${skillId}:only_${expectedPrompts}_possible_prompts`)
  const prompts = new Set()
  const passages = new Set()
  for (let seed = 0; seed < expectedPrompts * 2; seed += 1) {
    const skill = { id: skillId, name: skillId, generator_key: 'reading' }
    const question = generated.generateSpanishReadingGenerated(skill, 3, seed)
    if (!question) { failures.push(`${skillId}:missing_question`); continue }
    prompts.add(question.prompt)
    passages.add(semanticQuestionSignature(question.prompt))
    if (question.options.length !== 4 || new Set(question.options).size !== 4) failures.push(`${skillId}:invalid_options_seed_${seed}`)
    if (question.answerIndex < 0 || question.answerIndex > 3) failures.push(`${skillId}:invalid_answer_seed_${seed}`)
    if (!question.solution?.trim()) failures.push(`${skillId}:missing_solution_seed_${seed}`)
  }
  uniquePrompts += prompts.size
  if (prompts.size !== expectedPrompts) failures.push(`${skillId}:${prompts.size}_sampled_unique_prompts_expected_${expectedPrompts}`)
  if (passages.size !== expectedPassages) failures.push(`${skillId}:${passages.size}_semantic_passages_expected_${expectedPassages}`)
}

const session = fs.readFileSync('components/SpanishReadingSession.tsx', 'utf8')
if (!session.includes('generateSpanishReadingGenerated')) failures.push('session:not_wired_to_course_depth_generator')
if (!session.includes('recentReadingSignatures')) failures.push('session:missing_semantic_history')
if (!session.includes('readingSignature(nextQuestion.prompt)')) failures.push('session:missing_semantic_repeat_guard')
if (!session.includes('return semanticQuestionSignature(prompt)')) failures.push('session:missing_shared_semantic_signature')

console.log(JSON.stringify({ scenarios: generated.spanishReadingGeneratedScenarioCount(), skills: expectedSkills.length, uniquePrompts, minimumPassagesPerSkill, minimumPromptsPerSkill, failures }, null, 2))
if (failures.length) process.exit(1)
