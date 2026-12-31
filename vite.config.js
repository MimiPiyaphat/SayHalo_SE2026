import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      // Keep the S-12 mock directly accessible without adding a route in App.
      input: ['index.html', 's12.html'],
    },
  },
})
