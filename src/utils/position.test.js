import { describe, expect, it } from 'vitest'
import { positionChanges, positionForIndex } from './position'

describe('positionForIndex', () => {
  it('gera chaves de largura fixa em ordem alfabética crescente', () => {
    const keys = Array.from({ length: 2000 }, (_, i) => positionForIndex(i))
    expect(keys.every((key) => key.length === 4)).toBe(true)
    expect([...keys].sort()).toEqual(keys)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('fica antes das posições que o backend cria no fim da coluna', () => {
    const last = positionForIndex(9)
    expect(last + 'a' > last).toBe(true)
  })

  it('rejeita índices inválidos', () => {
    expect(() => positionForIndex(-1)).toThrow(RangeError)
    expect(() => positionForIndex(1.5)).toThrow(RangeError)
  })
})

describe('positionChanges', () => {
  it('retorna apenas os cards que mudaram', () => {
    const cards = [
      { id: 1, position: positionForIndex(0) },
      { id: 3, position: positionForIndex(2) },
      { id: 2, position: positionForIndex(1) }
    ]
    expect(positionChanges(cards)).toEqual([
      { id: 3, position: positionForIndex(1) },
      { id: 2, position: positionForIndex(2) }
    ])
  })
})
