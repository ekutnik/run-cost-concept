import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// GitHub Pages serves the site from /<repo name>/.
export default defineConfig({
  base: "/run-cost-concept/",
  plugins: [react()],
  test: { include: ["src/**/*.test.{ts,tsx}"] },
});
