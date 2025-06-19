import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '') // Load environment variables

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: env.VITE_API_BASE_URL || 'https://auth.devsytech.com', // Use env variable or fallback
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '') // Remove '/api' prefix
        }
      }
    }
  }
})