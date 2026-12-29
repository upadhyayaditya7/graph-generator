import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // Keep the large math and graph libraries in their own cached chunks.
        codeSplitting: {
          groups: [
            { name: 'mathjs', test: /node_modules[\\/]mathjs/ },
            { name: 'mafs', test: /node_modules[\\/](mafs|@use-gesture)/ },
          ],
        },
      },
    },
  },
})
