<template>
  <app-layout :title="board?.title || 'Quadro'">
    <div class="board-view">
      <div class="board-header">
        <div>
          <router-link to="/boards" class="back-link">
            <i class="fas fa-arrow-left"></i> Quadros
          </router-link>
          <h1>{{ board?.title }}</h1>
        </div>
        <button class="btn-primary" @click="showNewList = true">
          <i class="fas fa-plus"></i>
          Nova lista
        </button>
      </div>

      <p v-if="error" class="alert">{{ error }}</p>
      <p v-else-if="loading" class="muted">Carregando…</p>

      <div class="lists">
        <list-column
          v-for="list in lists"
          :key="list.id"
          :list="list"
          @error="showError"
          @card-moved="onCardMoved"
          @rename="renameList"
          @remove="removeList"
        />
        <p v-if="!loading && lists.length === 0" class="muted">Crie a primeira lista do quadro.</p>
      </div>

      <modal v-model="showNewList" title="Nova lista">
        <form class="form" @submit.prevent="createList">
          <div class="form-group">
            <label for="listTitle">Título</label>
            <input id="listTitle" v-model.trim="newListTitle" minlength="3" maxlength="100" required autofocus />
          </div>
        </form>
        <template #footer>
          <button class="btn-secondary" @click="showNewList = false">Cancelar</button>
          <button class="btn-primary" :disabled="newListTitle.length < 3" @click="createList">Criar</button>
        </template>
      </modal>
    </div>
  </app-layout>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppLayout from '@/components/layout/AppLayout.vue'
import Modal from '@/components/common/Modal.vue'
import ListColumn from '@/components/ListColumn.vue'
import { boardsApi, cardsApi, listsApi } from '@/api/client'

const route = useRoute()
const boardId = Number(route.params.id)

const board = ref(null)
const lists = ref([])
const loading = ref(false)
const error = ref('')
const showNewList = ref(false)
const newListTitle = ref('')

function showError(message) {
  error.value = message
}

async function loadCards(list) {
  list.cards = await cardsApi.byList(list.id)
  return list
}

async function fetchBoard() {
  loading.value = true
  error.value = ''
  try {
    const [boardData, listData] = await Promise.all([boardsApi.get(boardId), listsApi.byBoard(boardId)])
    board.value = boardData
    lists.value = await Promise.all(listData.map(loadCards))
  } catch (e) {
    showError(e.status === 404 ? 'Quadro não encontrado.' : `Não foi possível carregar o quadro: ${e.message}`)
  } finally {
    loading.value = false
  }
}

async function createList() {
  if (newListTitle.value.length < 3) return
  try {
    const list = await listsApi.create(boardId, newListTitle.value)
    lists.value.push({ ...list, cards: [] })
    showNewList.value = false
    newListTitle.value = ''
  } catch (e) {
    showError(`Não foi possível criar a lista: ${e.message}`)
  }
}

async function renameList(list, title) {
  try {
    const updated = await listsApi.update({ id: list.id, boardId, title, position: list.position })
    list.title = updated.title
  } catch (e) {
    showError(`Não foi possível renomear a lista: ${e.message}`)
  }
}

async function removeList(list) {
  try {
    await listsApi.remove(list.id)
    lists.value = lists.value.filter((l) => l.id !== list.id)
  } catch (e) {
    showError(`Não foi possível excluir a lista: ${e.message}`)
  }
}

// Se uma movimentação falhar, recarrega os cards para a tela voltar a refletir o backend.
async function onCardMoved() {
  try {
    await Promise.all(lists.value.map(loadCards))
  } catch (e) {
    showError(`Não foi possível atualizar as listas: ${e.message}`)
  }
}

onMounted(fetchBoard)
</script>

<style scoped>
.board-view {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.board-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 1.5rem;
}

.board-header h1 {
  font-size: 1.875rem;
  font-weight: 600;
  margin-top: 0.25rem;
}

.back-link {
  color: #6b7280;
  text-decoration: none;
  font-size: 0.875rem;
}

.lists {
  flex: 1;
  display: flex;
  gap: 1.25rem;
  align-items: flex-start;
  overflow-x: auto;
  padding-bottom: 1rem;
}
</style>
