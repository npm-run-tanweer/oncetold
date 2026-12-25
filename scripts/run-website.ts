import { spawn } from "node:child_process";
import { once } from "node:events";
import path from "node:path";

const NEXT_PROGRAM = path.join(
  process.cwd(),
  "node_modules",
  "next",
  "dist",
  "bin",
  "next",
);

/** Closing the terminal window sends the last one. */
const STOP_SIGNALS = [
  "SIGINT",
  "SIGTERM",
  "SIGHUP",
] as const;

/** Runs the website until it ends or gets stopped. */
export async function runWebsite(
  nextCommand: "dev" | "start",
): Promise<number> {
  const { APPLICATION_URL = "http://localhost:3000" } =
    process.env;
  const { port } = new URL(APPLICATION_URL);
  const website = spawn(
    process.execPath,
    [
      NEXT_PROGRAM,
      nextCommand,
      ...(port ? ["--port", port] : []),
    ],
    { stdio: "inherit" },
  );
  for (const signal of STOP_SIGNALS) {
    process.once(signal, () => website.kill(signal));
  }
  const [exitCode] = (await once(website, "exit")) as [
    number | null,
  ];
  return exitCode === null ? 1 : exitCode;
}
