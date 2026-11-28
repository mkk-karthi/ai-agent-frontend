import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": process.env.VITE_BACKEND_URL || "http://localhost:8000", // Redirects frontend /api requests to the backend
      "/uploads": process.env.VITE_BACKEND_URL || "http://localhost:8000", // Redirects frontend /uploads requests to the backend
    },
  },
});
