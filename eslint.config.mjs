import "@rushstack/eslint-patch/modern-module-resolution.js";
import { defineConfig } from "eslint/config";
import nextBase from "eslint-config-next";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals.js";
import nextTypescript from "eslint-config-next/typescript.js";

export default defineConfig([
  nextBase,
  nextCoreWebVitals,
  nextTypescript,
  {
    ignores: [".next/**", "out/**", "build/**", "next-env.d.ts"],
  },
]);
