<template>
  <section class="list-column">
    <header class="list-header">
      <h3 :title="list.title">{{ list.title }}</h3>
      <span class="count">{{ list.cards.length }}</span>
      <button class="btn-icon" title="Renomear lista" @click="startRename">
        <i class="fas fa-pen"></i>
      </button>
      <button class="btn-icon" title="Excluir lista" @click="confirmRemove">
        <i class="fas fa-trash"></i>
      </button>
    </header>

    <vue-draggable
      v-model="list.cards"
      group="cards"
      class="cards"
      ghost-class="ghost"
      :animation="150"
      @add="onAdd"
      @update="onReorder"
    >
      <card-item v-for="card in list.cards" :key="card.id" :card="card" @open="openEditor" />
    </vue-draggable>

    <button class="btn-add" @click="showNewCard = true">
      <i class="fas fa-plus"></i> Adicionar card
    </button>

    <modal v-model="showNewCard" title="Novo card">
      <form class="form" @submit.prevent="createCard">
        <div class="form-group">
          <label :for="`card-title-${list.id}`">Título</label>
          <input :id="`card-title-${list.id}`" v-model.trim="draft.title" minlength="3" maxlength="100" required autofocus />
        </div>
        <div class="form-group">
          <label :for="`card-content-${list.id}`">Descrição</label>
          <textarea :id="`card-content-${list.id}`" v-model="draft.content" maxlength="1000" rows="3"></textarea>
        </div>
      </form>
      <template #footer>
        <button class="btn-secondary" @click="showNewCard = false">Cancelar</button>
        <button class="btn-primary" :disabled="draft.title.length < 3" @click="createCard">Criar</button>
      </template>
    </modal>

    <modal v-model="showEditor" title="Editar card">
      <form class="form" @submit.prevent="saveCard">
        <div class="form-group">
          <label :for="`edit-title-${list.id}`">Título</label>
          <input :id="`edit-title-${list.id}`" v-model.trim="editor.title" minlength="3" maxlength="100" required />
        </div>
        <div class="form-group">
          <label :for="`edit-content-${list.id}`">Descrição</label>
          <textarea :id="`edit-content-${list.id}`" v-model="editor.content" maxlength="1000" rows="4"></textarea>
        </div>
      </form>
      <template #footer>
        <button class="btn-danger" @click="removeCard">Excluir</button>
        <button class="btn-secondary" @click="showEditor = false">Cancelar</button>
        <button class="btn-primary" :disabled="editor.title.length < 3" @click="saveCard">Salvar</button>
      </template>
    </modal>

    <modal v-model="showRename" title="Renomear lista">
      <form class="form" @submit.prevent="rename">
        <div class="form-group">
          <label :for="`list-title-${list.id}`">Título</label>
          <input :id="`list-title-${list.id}`" v-model.trim="renameTitle" minlength="3" maxlength="100" required />
        </div>
      </form>
      <template #footer>
        <button class="btn-secondary" @click="showRename = false">Cancelar</button>
        <button class="btn-primary" :disabled="renameTitle.length < 3" @click="rename">Salvar</button>
      </template>
    </modal>
  </section>
</template>

<script setup>
import { nextTick, reactive, ref } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import CardItem from './CardItem.vue'
import Modal from './common/Modal.vue'
import { cardsApi } from '@/api/client'
import { positionChanges } from '@/utils/position'

const props = defineProps({
  list: { type: Object, required: true }
})
const emit = defineEmits(['error', 'card-moved', 'rename', 'remove'])

const showNewCard = ref(false)
const draft = reactive({ title: '', content: '' })
const showRename = ref(false)
const renameTitle = ref('')

async function createCard() {
  if (draft.title.length < 3) return
  try {
    const card = await cardsApi.create(props.list.id, draft.title, draft.content)
    props.list.cards.push(card)
    showNewCard.value = false
    draft.title = ''
    draft.content = ''
  } catch (e) {
    emit('error', `Não foi possível criar o card: ${e.message}`)
  }
}

const showEditor = ref(false)
const editor = reactive({ card: null, title: '', content: '' })

function openEditor(card) {
  Object.assign(editor, { card, title: card.title, content: card.content || '' })
  showEditor.value = true
}

async function saveCard() {
  if (editor.title.length < 3) return
  try {
    const updated = await cardsApi.update({ ...editor.card, title: editor.title, content: editor.content })
    Object.assign(editor.card, updated)
    showEditor.value = false
  } catch (e) {
    emit('error', `Não foi possível salvar o card: ${e.message}`)
  }
}

async function removeCard() {
  const card = editor.card
  if (!confirm(`Excluir o card "${card.title}"?`)) return
  try {
    await cardsApi.remove(card.id)
    props.list.cards.splice(props.list.cards.indexOf(card), 1)
    showEditor.value = false
  } catch (e) {
    emit('error', `Não foi possível excluir o card: ${e.message}`)
  }
}

/**
 * Card que chegou de outra lista: o backend move o card (que vai para o fim da
 * lista) e em seguida esta coluna regrava as posições na ordem da tela.
 */
async function onAdd(event) {
  await nextTick()
  const card = props.list.cards[event.newIndex]
  await syncOrder(async () => Object.assign(card, await cardsApi.move(card.id, props.list.id)))
}

/** Reordenação dentro da própria lista. */
async function onReorder() {
  await nextTick()
  await syncOrder()
}

async function syncOrder(before) {
  try {
    if (before) await before()
    await persistOrder()
  } catch (e) {
    emit('error', `Não foi possível mover o card: ${e.message}`)
    emit('card-moved')
  }
}

async function persistOrder() {
  const changes = positionChanges(props.list.cards)
  await Promise.all(changes.map(({ id, position }) => cardsApi.setPosition(id, position)))
  for (const { id, position } of changes) {
    const card = props.list.cards.find((c) => c.id === id)
    if (card) card.position = position
  }
}

function startRename() {
  renameTitle.value = props.list.title
  showRename.value = true
}

function rename() {
  if (renameTitle.value.length < 3) return
  emit('rename', props.list, renameTitle.value)
  showRename.value = false
}

function confirmRemove() {
  if (confirm(`Excluir a lista "${props.list.title}" e seus cards?`)) {
    emit('remove', props.list)
  }
}
</script>

<style scoped>
.list-column {
  width: 290px;
  flex-shrink: 0;
  background-color: #eef0f3;
  border-radius: 0.75rem;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  max-height: 100%;
}

.list-header {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-bottom: 0.75rem;
}

.list-header h3 {
  flex: 1;
  font-size: 1rem;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.count {
  background-color: #e5e7eb;
  color: #4b5563;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
}

.cards {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  min-height: 2.5rem;
  overflow-y: auto;
}

.ghost {
  opacity: 0.4;
}

.btn-add {
  margin-top: 0.75rem;
  background: none;
  border: none;
  color: #6b7280;
  text-align: left;
  padding: 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
}

.btn-add:hover {
  background-color: #e5e7eb;
  color: #1f2937;
}
</style>
