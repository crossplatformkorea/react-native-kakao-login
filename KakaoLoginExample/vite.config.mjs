import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { 'react-native': 'react-native-web' },
    // The library has a web version of its entry, as `index.web`.
    extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js'],
  },
  // The Redirect URI of the sample app in Kakao Developers.
  server: {
    port: 3000,
    strictPort: true,
    // The library is a link to the parent folder.
    fs: { allow: ['..'] },
  },
});
