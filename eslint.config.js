import js from "@eslint/js";
import pluginVue from "eslint-plugin-vue";
import vuePrettierConfig from "@vue/eslint-config-prettier";
import globals from "globals";

export default [
  {
    // npm run lint・CI は "." を渡すので、ビルドと Playwright の出力（レポートの JS など）は除く（#140）
    ignores: [
      "dist/**",
      "playwright-report/**",
      "test-results/**",
      "blob-report/**"
    ]
  },
  js.configs.recommended,
  ...pluginVue.configs["flat/essential"],
  vuePrettierConfig,
  {
    files: ["**/*.{js,vue}"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2022
      }
    },
    rules: {
      "no-console": process.env.NODE_ENV === "production" ? "error" : "off",
      "no-debugger": process.env.NODE_ENV === "production" ? "error" : "off"
    }
  },
  {
    files: ["*.config.js"],
    languageOptions: {
      globals: {
        ...globals.node
      }
    }
  }
];
