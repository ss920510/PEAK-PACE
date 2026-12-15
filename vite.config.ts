import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 部署時由環境變數 VITE_BASE_PATH 動態設定子路徑（例如 /Sport_Crew/）
const basePath = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  plugins: [react()],
  base: basePath,
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
