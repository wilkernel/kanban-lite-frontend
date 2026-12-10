import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'url'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = env.VITE_BACKEND_URL || 'http://localhost:8080/kanban-lite-api-1.0-SNAPSHOT'

  return {
    plugins: [vue()],
    server: {
      port: 3000,
      // O navegador fala só com o dev server; ele repassa /api ao Payara.
      proxy: {
        '/api': { target: backend, changeOrigin: true }
      }
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    }
  }
})
