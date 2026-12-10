/**
 * Cliente único da API do Kanban Lite.
 *
 * Todas as telas falam com o backend por aqui. Em desenvolvimento, `/api` é
 * encaminhado pelo dev server do Vite (veja vite.config.js); em produção, o
 * mesmo caminho é servido pelo proxy reverso na frente do Payara.
 */
const BASE_URL = '/api'

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(method, path, { body, query } = {}) {
  const url = new URL(BASE_URL + path, window.location.origin)
  Object.entries(query || {}).forEach(([key, value]) => url.searchParams.set(key, value))

  const response = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  })

  if (!response.ok) {
    let message = `Erro ${response.status}`
    try {
      const data = await response.json()
      message = data.message || data.error || message
    } catch {
      // resposta sem corpo JSON
    }
    throw new ApiError(response.status, message)
  }

  return response.status === 204 ? null : response.json()
}

// O backend exige "position" no corpo, mas calcula a posição real ao criar.
const PLACEHOLDER_POSITION = 'a'

export const boardsApi = {
  list: () => request('GET', '/boards'),
  get: (id) => request('GET', `/boards/${id}`),
  create: (title) => request('POST', '/boards', { body: { title } }),
  update: (board) => request('PUT', `/boards/${board.id}`, { body: board }),
  remove: (id) => request('DELETE', `/boards/${id}`)
}

export const listsApi = {
  byBoard: (boardId) => request('GET', `/lists/board/${boardId}`),
  create: (boardId, title) =>
    request('POST', '/lists', { body: { boardId, title, position: PLACEHOLDER_POSITION } }),
  update: (list) => request('PUT', `/lists/${list.id}`, { body: list }),
  remove: (id) => request('DELETE', `/lists/${id}`)
}

export const cardsApi = {
  byList: (listId) => request('GET', `/cards/list/${listId}`),
  create: (listId, title, content) =>
    request('POST', '/cards', { body: { listId, title, content, position: PLACEHOLDER_POSITION } }),
  update: (card) => request('PUT', `/cards/${card.id}`, { body: card }),
  move: (id, listId) => request('PUT', `/cards/${id}/move`, { query: { listId } }),
  setPosition: (id, position) => request('PUT', `/cards/${id}/position`, { query: { position } }),
  remove: (id) => request('DELETE', `/cards/${id}`)
}
