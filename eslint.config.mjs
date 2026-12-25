import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";
import unicorn from "eslint-plugin-unicorn";
import { defineConfig, globalIgnores } from "eslint/config";

/**
 * Names that a library or a file format requires. Every
 * other short form is refused.
 */
const REQUIRED_NAMES = {
  props: true,
  ref: true,
  refs: true,
  params: true,
  searchParams: true,
  generateStaticParams: true,
  env: true,
  dev: true,
  src: true,
  args: true,
};

/** The plugin would shorten these. We want full names. */
const FULL_NAMES = {
  app: { application: false },
  application: { app: false },
  applications: { apps: false },
  config: { configuration: true },
  configuration: { config: false },
  id: { identifier: false },
  info: { information: true },
  auth: { authentication: true },
  repo: { repository: true },
  org: { organization: true },
  spec: { specification: true },
};

const FLAT_DESIGN_MESSAGE =
  "The design is flat: no shadows and no gradients.";
const SHADOW_OR_GRADIENT = String.raw`(^|[\s:!])(shadow|drop-shadow|text-shadow|inset-shadow|bg-gradient|bg-linear|bg-radial|bg-conic)-(?!none)[\w\[]`;

const eslintConfiguration = defineConfig([
  globalIgnores([
    ".next/**",
    ".local/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
  ...nextCoreWebVitals,
  ...nextTypeScript,
  unicorn.configs.recommended,
  {
    rules: {
      "unicorn/name-replacements": [
        "error",
        {
          allowList: REQUIRED_NAMES,
          replacements: FULL_NAMES,
        },
      ],
      "unicorn/no-null": "off",
      "unicorn/no-await-expression-member": "off",
      "unicorn/consistent-compound-words": "off",
      "unicorn/no-magic-escape-sequences": "off",
      "unicorn/prefer-iterator-helpers": "off",
      "unicorn/prefer-iterator-to-array": "off",
      "unicorn/consistent-class-member-order": "off",
      "unicorn/consistent-boolean-name": [
        "error",
        {
          prefixes: {
            contains: true,
            looks: true,
            passes: true,
            needs: true,
            matches: true,
            belongs: true,
          },
        },
      ],
      "unicorn/single-line-block-comment-style": "off",
      "unicorn/no-asterisk-prefix-in-documentation-comments":
        "off",
      "unicorn/filename-case": [
        "error",
        {
          case: "kebabCase",
          // Next.js reads route parameters from these.
          ignore: [String.raw`^\[.+\]$`],
        },
      ],
      "id-length": [
        "error",
        {
          min: 2,
          properties: "never",
          exceptions: ["_"],
        },
      ],
      "no-console": "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules/*/repository/*"],
              message:
                "Only a module itself may use its repository. Go through the module's services.",
            },
          ],
        },
      ],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { fixStyle: "inline-type-imports" },
      ],
    },
  },
  {
    files: ["src/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: `Literal[value=/${SHADOW_OR_GRADIENT}/]`,
          message: FLAT_DESIGN_MESSAGE,
        },
        {
          selector: `TemplateElement[value.raw=/${SHADOW_OR_GRADIENT}/]`,
          message: FLAT_DESIGN_MESSAGE,
        },
        {
          selector:
            "JSXIdentifier[name=/^(linearGradient|radialGradient|feDropShadow)$/]",
          message: FLAT_DESIGN_MESSAGE,
        },
      ],
    },
  },
  {
    // What runs in the browser knows only the types.
    files: [
      "src/browser/**",
      "src/components/**",
      "src/features/**",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex:
                "^@/(server/|modules/[^/]+/(?!types/))",
              message:
                "The interface may only use a module's types. Everything else goes over HTTP.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["*.config.{ts,mjs}"],
    rules: { "unicorn/name-replacements": "off" },
  },
  {
    // Tests share one database, which is set up first.
    files: ["**/*.test.ts", "end-to-end-tests/**"],
    rules: {
      "unicorn/no-top-level-assignment-in-function": "off",
      "unicorn/consistent-function-scoping": "off",
      "unicorn/max-nested-calls": "off",
      "unicorn/require-array-sort-compare": "off",
      "unicorn/no-incorrect-template-string-interpolation":
        "off",
      "unicorn/no-unreadable-for-of-expression": "off",
    },
  },
  {
    files: ["scripts/**", "add-on/**"],
    rules: {
      "no-console": "off",
      "unicorn/no-process-exit": "off",
    },
  },
]);

export default eslintConfiguration;
