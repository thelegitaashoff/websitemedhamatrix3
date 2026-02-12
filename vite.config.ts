import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// Minimal Vite config required by Lovable platform
// Actual bundling is handled by Webpack (see webpack.config.js)
export default defineConfig({
  plugins: [react()],
  resolve: {
  alias: {
    "@": path.resolve(__dirname, "./src"),
    "react": path.resolve(__dirname, "./node_modules/react"),
    "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
    "react-router": path.resolve(__dirname, "./node_modules/react-router"),
    "react-router-dom": path.resolve(__dirname, "./node_modules/react-router-dom"),
  },
},

  server: {
    port: 8080,
    proxy: {
      // Proxy API calls during local development to avoid CORS issues.
      // Requests starting with /counselling/api will be forwarded to medhamatrix.com
      '/counselling/api': {
        target: 'https://medhamatrix.com',
        changeOrigin: true,
        secure: true,
        // If the remote path differs, you can add `rewrite` here.
      },
    },
  },
});
