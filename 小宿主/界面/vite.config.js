import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 打包到上一级的 public，服务端直接吐那儿的 index.html
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: '../public',
    // 不清空（2026-12-11）：public 里除了产物还有头像和手写页面，
    // 以前 emptyOutDir 一开，跑一次 vite build 就把它们一起抹了。实际发布走 打包.mjs。
    emptyOutDir: false,
    chunkSizeWarningLimit: 1200,
  },
  server: {
    port: 5199,
    proxy: {
      '/chat': 'http://127.0.0.1:8123',
      '/history': 'http://127.0.0.1:8123',
      '/config': 'http://127.0.0.1:8123',
      '/models': 'http://127.0.0.1:8123',
      '/health': 'http://127.0.0.1:8123',
      '/logs': 'http://127.0.0.1:8123',
    },
  },
})
