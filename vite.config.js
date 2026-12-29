import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_API_BASE_URL || 'https://api-gateway-2b5x.onrender.com';
  const proxyConfig = {
    target,
    changeOrigin: true,
    secure: true,
  };

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        '/user-service': proxyConfig,
        '/dsa-service': proxyConfig,
        '/progress-service': proxyConfig,
        '/review-service': proxyConfig,
        '/leaderboard-service': proxyConfig,
        '/admin-service': proxyConfig,
      },
    },
  };
});
