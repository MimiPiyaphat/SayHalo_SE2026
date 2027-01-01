import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      // Keep the standalone mocks directly accessible without adding a route in App.
      input: ['index.html', 's12.html', 's15.html', 's16a.html'],
    },
  },
})
