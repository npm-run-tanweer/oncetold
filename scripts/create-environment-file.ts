import { createEnvironmentFile } from "./environment-file";

console.log(
  createEnvironmentFile() === "created"
    ? "Created .env.local. Start with: bun run dev"
    : ".env.local is already there, so nothing changed.",
);
