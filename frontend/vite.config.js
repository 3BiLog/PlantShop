import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  define: {
    // Khai báo biến môi trường trực tiếp
    "import.meta.env.DEV": true, // true khi dev
    "import.meta.env.PROD": false, // false khi dev
    "import.meta.env.VITE_API_URL": JSON.stringify("http://localhost:5000"),
  },
});
