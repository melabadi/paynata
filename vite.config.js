import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createMockApi } from './server/mock-api.js';
import { openShopStore } from './server/shop-store.js';

function mountShop(server) {
  const store = openShopStore();
  server.middlewares.use(createMockApi(store));
  server.httpServer?.once('close', () => store.close());
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'paynata-mock-shop',
      configureServer: mountShop,
      configurePreviewServer: mountShop
    }
  ]
});
