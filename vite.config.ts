/// <reference types="vitest" />

import legacy from '@vitejs/plugin-legacy'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { defineConfig } from 'vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    legacy()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['vue', '@ionic/vue', 'vue-router'],
          'capacitor': ['@capacitor/core', '@capacitor-community/sqlite']
        }
      }
    }
  },
  test: {
    globals: true,
    environment: 'jsdom'
  }
})
