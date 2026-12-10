# Kanban Lite — Frontend

Interface do [Kanban Lite](https://github.com/wilkernel/kanban-lite-backend): quadros, listas e cards com
arrastar e soltar, consumindo a API REST em Jakarta EE.

**Stack:** Vue 3 · Vite · Vue Router · vue-draggable-plus · Vitest

![Quadro com listas e cards](docs/screenshot.png)

## Funcionalidades

- Criar, abrir e excluir quadros
- Criar, renomear e excluir listas
- Criar, editar e excluir cards
- Arrastar cards entre listas e reordenar dentro da lista, com a ordem gravada no backend

## Executar

Pré-requisitos: Node.js 18+ e o [backend](https://github.com/wilkernel/kanban-lite-backend) rodando no Payara.

```bash
cp .env.example .env   # ajuste VITE_BACKEND_URL se o backend estiver em outro endereço
npm install
npm run dev            # http://localhost:3000
```

O dev server encaminha `/api` para o backend, então não é preciso configurar CORS.
Em produção, sirva o conteúdo de `dist/` (`npm run build`) atrás de um proxy reverso que faça o mesmo.

## Estrutura

```
src/
├── api/client.js        # cliente único da API (quadros, listas, cards)
├── utils/position.js    # chaves de ordenação dos cards
├── views/               # páginas: lista de quadros e quadro
└── components/          # colunas, cards, modal e layout
```

## Testes

```bash
npm test
```
