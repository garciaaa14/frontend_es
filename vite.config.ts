import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxy para evitar problemas de CORS durante o desenvolvimento.
// Ajusta o target se o teu backend estiver noutro porto.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true
      }
    }
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/testSetup.ts"]
  }
});
