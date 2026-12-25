/** @type {import("prettier").Config} */
const prettierConfiguration = {
  printWidth: 60,
  plugins: ["prettier-plugin-tailwindcss"],
  tailwindStylesheet: "./src/app/globals.css",
  tailwindFunctions: ["combineClassNames", "cva"],
};

export default prettierConfiguration;
