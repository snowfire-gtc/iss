import { defineConfig } from 'vite';

export default defineConfig({
  // ВАЖНО: './' заставляет Vite использовать относительные пути, 
  // что критически важно для GitHub Pages.
  base: './', 
  
  server: { 
    port: 5173, 
    open: false 
  },
  
  build: {
    outDir: 'docs', // Собираем сайт в папку docs (стандарт для GitHub Pages)
    target: 'es2022',
    sourcemap: true,
    assetsInlineLimit: 0,
  },
  
  resolve: {
    alias: { '@': '/src' },
  },
});