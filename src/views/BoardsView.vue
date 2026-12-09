<template>
  <app-layout title="Quadros">
    <div class="boards-view">
      <div class="boards-header">
        <div>
          <h1>Meus quadros</h1>
          <p class="subtitle">Organize tarefas em listas e cards</p>
        </div>
        <button class="btn-primary" @click="showCreate = true">
          <i class="fas fa-plus"></i>
          Novo quadro
        </button>
      </div>

      <p v-if="error" class="alert">{{ error }}</p>
      <p v-else-if="loading" class="muted">Carregando…</p>
      <p v-else-if="boards.length === 0" class="muted">Nenhum quadro ainda. Crie o primeiro.</p>

      <div class="boards-grid">
        <div v-for="board in boards" :key="board.id" class="board-card" @click="openBoard(board)">
          <div class="board-card-header">
            <h3>{{ board.title }}</h3>
            <button class="btn-icon" title="Excluir quadro" @click.stop="removeBoard(board)">
              <i class="fas fa-trash"></i>
            </button>
          </div>
          <p v-if="board.createdAt" class="muted">Criado em {{ formatDate(board.createdAt) }}</p>
        </div>
      </div>

      <modal v-model="showCreate" title="Novo quadro">
        <form class="form" @submit.prevent="createBoard">
          <div class="form-group">
            <label for="boardTitle">Título</label>
            <input id="boardTitle" v-model.trim="newTitle" minlength="3" maxlength="100" required autofocus />
          </div>
        </form>
        <template #footer>
          <button class="btn-secondary" @click="showCreate = false">Cancelar</button>
          <button class="btn-primary" :disabled="newTitle.length < 3" @click="createBoard">Criar</button>
        </template>
      </modal>
    </div>
  </app-layout>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppLayout from '@/components/layout/AppLayout.vue'
import Modal from '@/components/common/Modal.vue'
import { boardsApi } from '@/api/client'

const router = useRouter()
const boards = ref([])
const loading = ref(false)
const error = ref('')
const showCreate = ref(false)
const newTitle = ref('')

async function fetchBoards() {
  loading.value = true
  error.value = ''
  try {
    boards.value = await boardsApi.list()
  } catch (e) {
    error.value = `Não foi possível carregar os quadros: ${e.message}`
  } finally {
    loading.value = false
  }
}

async function createBoard() {
  if (newTitle.value.length < 3) return
  try {
    const board = await boardsApi.create(newTitle.value)
    boards.value.push(board)
    showCreate.value = false
    newTitle.value = ''
  } catch (e) {
    error.value = `Não foi possível criar o quadro: ${e.message}`
  }
}

async function removeBoard(board) {
  if (!confirm(`Excluir o quadro "${board.title}" e todo o seu conteúdo?`)) return
  try {
    await boardsApi.remove(board.id)
    boards.value = boards.value.filter((b) => b.id !== board.id)
  } catch (e) {
    error.value = `Não foi possível excluir o quadro: ${e.message}`
  }
}

function openBoard(board) {
  router.push({ name: 'board', params: { id: board.id } })
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('pt-BR')
}

onMounted(fetchBoards)
</script>

<style scoped>
.boards-view {
  max-width: 1200px;
  margin: 0 auto;
}

.boards-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.boards-header h1 {
  font-size: 1.875rem;
  font-weight: 600;
}

.subtitle {
  color: #6b7280;
  margin-top: 0.5rem;
}

.boards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.board-card {
  background-color: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.board-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.board-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
}

.board-card-header h3 {
  font-size: 1.25rem;
  font-weight: 600;
}
</style>
