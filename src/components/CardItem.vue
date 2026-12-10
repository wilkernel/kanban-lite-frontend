<template>
  <article class="card-item" @click="$emit('open', card)">
    <h4>{{ card.title }}</h4>
    <p v-if="card.content" class="card-content">{{ card.content }}</p>
  </article>
</template>

<script setup>
defineProps({
  card: { type: Object, required: true }
})
defineEmits(['open'])
</script>

<style scoped>
.card-item {
  background-color: white;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  cursor: grab;
  transition: box-shadow 0.2s;
}

.card-item:hover {
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.12);
}

.card-item h4 {
  font-size: 0.9375rem;
  font-weight: 500;
}

.card-content {
  margin-top: 0.375rem;
  font-size: 0.875rem;
  color: #6b7280;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  white-space: pre-line;
}
</style>
