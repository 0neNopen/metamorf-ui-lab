import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // First, because a group also takes its modules' dependencies. Without this React would land
            // in a three.js chunk and the entry would have to load all of them up front.
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            // Only reached through the lazily imported stage. Split along the library's own seams these
            // download in parallel and never delay first paint.
            { name: 'three-core', test: /node_modules[\\/]three[\\/]build[\\/]three\.core/ },
            { name: 'three-renderer', test: /node_modules[\\/]three[\\/]/ },
            { name: 'three-react', test: /node_modules[\\/](three-stdlib|@react-three)[\\/]/ },
            { name: 'motion', test: /node_modules[\\/](motion|motion-dom|motion-utils|framer-motion)[\\/]/ },
          ],
        },
      },
    },
  },
});
