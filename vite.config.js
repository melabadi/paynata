import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { mockApi } from './server/mock-api.js';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'paynata-mock-shop',
      configureServer(server) { server.middlewares.use(mockApi); },
      configurePreviewServer(server) { server.middlewares.use(mockApi); }
    }
  ]
});
