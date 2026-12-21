const browserGlobals = [
  "window",
  "document",
  "localStorage",
  "fetch",
  "AbortController",
  "URL",
  "URLSearchParams",
  "console",
  "setTimeout",
  "clearTimeout",
  "requestAnimationFrame",
  "cancelAnimationFrame",
  "HTMLElement",
  "Element",
  "Node",
  "Event",
  "CustomEvent",
  "history",
  "location",
  "navigator",
];

const nodeGlobals = [
  "process",
  "globalThis",
  "__dirname",
  "__filename",
  "module",
  "require",
  "Buffer",
  "setImmediate",
  "clearImmediate",
];

export default [
  {
    ignores: ["dist/**", "node_modules/**", "coverage/**"],
  },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: Object.fromEntries(
        [...browserGlobals, ...nodeGlobals].map((name) => [name, "readonly"]),
      ),
    },
    rules: {
      "no-undef": "error",
      "no-unreachable": "error",
      "no-constant-condition": "error",
      "no-dupe-keys": "error",
      "no-unexpected-multiline": "error",
      "no-unused-vars": [
        "warn",
        {
          args: "none",
          caughtErrors: "none",
          varsIgnorePattern: "^_",
        },
      ],
    },
  },
];
