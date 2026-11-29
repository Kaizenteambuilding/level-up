const assert = require('node:assert/strict')
const { semanticQuestionSignature } = require('../lib/questionAntiRepeat.ts')

const map = 'En dos mapas del mismo territorio, uno a escala 1:10 000 y otro a 1:100 000, ¿cuál muestra más detalle?'
const mapHistory = semanticQuestionSignature('Reto geográfico: ' + map)
assert.equal(semanticQuestionSignature('Reto geografico: ' + map), mapHistory)
assert.equal(semanticQuestionSignature('Analiza el mapa o la situación: ' + map), mapHistory)
assert.notEqual(semanticQuestionSignature('¿Qué representa la leyenda de un mapa?'), mapHistory)

const passage = 'Lee: «La plaza despertó poco a poco. Los toldos de colores se abrieron como flores y el murmullo de las conversaciones llenó el aire».'
const readingHistory = semanticQuestionSignature(passage + ' ¿Qué efecto produce el recurso expresivo?')
assert.equal(semanticQuestionSignature(passage + ' ¿Cómo contribuye el lenguaje figurado al texto?'), readingHistory)
assert.notEqual(semanticQuestionSignature('Lee: «La estación estaba vacía». ¿Qué efecto produce el recurso expresivo?'), readingHistory)
assert.notEqual(
  semanticQuestionSignature('Lee: «Solo llegaron 3 personas». ¿Qué podemos inferir?'),
  semanticQuestionSignature('Lee: «Solo llegaron 8 personas». ¿Qué podemos inferir?'),
)

console.log('Cartography and Spanish Reading production regressions passed.')
