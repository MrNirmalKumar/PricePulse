import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'motion': ['framer-motion'],
          'charts': ['recharts'],
          'utils': ['axios', 'react-hot-toast'],
        },
      },
    },
    chunkSizeWarningLimit: 450,
    minify: 'esbuild',
    target: 'esnext',
  },

  optimizeDeps: {
    include: ['react', 'react-dom', 'framer-motion', 'recharts', 'axios'],
  },
})
