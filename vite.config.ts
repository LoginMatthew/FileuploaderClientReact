import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'FILEUPLOADER_')
  const target = env.FILEUPLOADER_API_URL || 'http://localhost:5003'
  const proxy = { '/api': { target, changeOrigin: true } }

  return {
    plugins: [react()],
    server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy },
    preview: { host: '127.0.0.1', proxy },
  }
})
