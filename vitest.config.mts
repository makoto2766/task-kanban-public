import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // tsconfig.json の paths（"@/*"）をテストでも使えるようにする
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
  },
});
