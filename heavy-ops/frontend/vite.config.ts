import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // '/assets' est proxifié vers le backend : on sert le bundle ailleurs pour que le build de prod fonctionne
    assetsDir: 'static'
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:4100',
      '/assets': 'http://localhost:4100'
    }
  }
});
