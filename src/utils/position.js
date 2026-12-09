/**
 * Posições de cards são strings comparadas em ordem alfabética pelo backend
 * (ORDER BY position). Ao reordenar, a coluna inteira recebe chaves novas de
 * largura fixa, o que garante que a ordem alfabética siga a ordem numérica.
 * Cards criados depois recebem "<última posição> + a" no backend, que continua
 * ficando no fim.
 */
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'
const WIDTH = 4

export function positionForIndex(index) {
  if (!Number.isInteger(index) || index < 0) {
    throw new RangeError('index deve ser um inteiro >= 0')
  }
  let value = index + 1
  let key = ''
  while (value > 0) {
    key = ALPHABET[value % 26] + key
    value = Math.floor(value / 26)
  }
  if (key.length > WIDTH) {
    throw new RangeError('coluna com cards demais para a largura da chave')
  }
  return key.padStart(WIDTH, 'a')
}

/** Retorna só os cards cuja posição precisa mudar para refletir a nova ordem. */
export function positionChanges(cards) {
  return cards
    .map((card, index) => ({ id: card.id, position: positionForIndex(index) }))
    .filter((change, index) => cards[index].position !== change.position)
}
