import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Frontend memanggil /api di origin yang sama; Vite meneruskannya ke backend (cookie jadi first-party).
  // Header Origin dihapus agar checkOrigin() di backend tidak menolak request dari dev server
  // (port Vite bisa berbeda dari yang terdaftar di CORS_ORIGIN).
  const target = env.VITE_PROXY_TARGET || 'http://localhost:3000'
  const proxyOpts = {
    target,
    changeOrigin: false,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    configure: (proxy: any) => {
      proxy.on('proxyReq', (proxyReq: { removeHeader: (name: string) => void }) => proxyReq.removeHeader('origin'))
    },
  }
  const proxy = { '/api': proxyOpts }
  return {
    plugins: [react(), tailwindcss()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  }
})
