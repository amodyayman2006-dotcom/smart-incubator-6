import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE PATH
// './' (relative) works on GitHub Pages for ANY repository name, so nothing needs editing.
// To force an absolute path instead, build with:  VITE_BASE=/your-repo-name/ npm run build
export default defineConfig({
  base: process.env.VITE_BASE ?? './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1200 },
});
