import { execFile, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import {
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import { findPostgresPrograms } from "./postgres-programs";

export interface LocalPostgresOptions {
  folder: string;
  userName: string;
  password: string;
  port: number;
  serverSettings?: string[];
}

export interface LocalPostgres {
  /** Does nothing if somebody else has started it. */
  stop: () => Promise<void>;
}

/** A UTF-8 locale, under the name each system uses. */
const UTF8_LOCALE =
  process.platform === "win32"
    ? "en-US.UTF-8"
    : "en_US.UTF-8";

const LOG_FILE_NAME = "server.log";
const LOG_LINES_TO_SHOW = 10;

const runProgram = promisify(execFile);

/**
 * Starts a Postgres that needs no installation. The first
 * start creates its folder and takes a few seconds longer.
 * One that is still running in this folder is used again.
 */
export async function startLocalPostgres(
  options: LocalPostgresOptions,
): Promise<LocalPostgres> {
  const { folder } = options;
  if (await isRunning(folder)) {
    return { stop: () => Promise.resolve() };
  }
  if (!existsSync(path.join(folder, "PG_VERSION"))) {
    await createDatabaseFolder(options);
  }
  await startServer(options);
  return { stop: () => stopLocalPostgres(folder) };
}

export async function stopLocalPostgres(
  folder: string,
): Promise<void> {
  const { controlProgram } = await findPostgresPrograms();
  try {
    await runProgram(controlProgram, [
      "stop",
      "--pgdata",
      folder,
    ]);
  } catch (error) {
    if (await isRunning(folder)) throw error;
  }
}

async function isRunning(folder: string): Promise<boolean> {
  const { controlProgram } = await findPostgresPrograms();
  try {
    await runProgram(controlProgram, [
      "status",
      "--pgdata",
      folder,
    ]);
    return true;
  } catch {
    return false;
  }
}

async function createDatabaseFolder({
  folder,
  userName,
  password,
}: LocalPostgresOptions): Promise<void> {
  const { creationProgram } = await findPostgresPrograms();
  const temporaryFolder = await mkdtemp(
    path.join(tmpdir(), "oncetold-"),
  );
  const passwordFile = path.join(
    temporaryFolder,
    "password",
  );
  try {
    await writeFile(passwordFile, password);
    await runProgram(creationProgram, [
      "--pgdata",
      folder,
      "--username",
      userName,
      "--pwfile",
      passwordFile,
      "--auth=scram-sha-256",
      "--encoding=UTF8",
      `--locale=${UTF8_LOCALE}`,
    ]);
  } finally {
    await rm(temporaryFolder, { recursive: true });
  }
}

async function startServer({
  folder,
  port,
  serverSettings = [],
}: LocalPostgresOptions): Promise<void> {
  const { controlProgram } = await findPostgresPrograms();
  const logFile = path.join(folder, LOG_FILE_NAME);
  const serverOptions = [
    `port=${port}`,
    "listen_addresses=localhost",
    ...serverSettings,
  ].map((setting) => `-c ${setting}`);
  const start = spawn(
    controlProgram,
    [
      "start",
      "--pgdata",
      folder,
      "--log",
      logFile,
      "--options",
      serverOptions.join(" "),
    ],
    // The server goes on in the background. It has to let
    // go of this terminal and must not hear its Ctrl+C.
    { stdio: "ignore", windowsHide: true },
  );
  const [exitCode] = (await once(start, "exit")) as [
    number | null,
  ];
  if (exitCode !== 0) {
    throw new Error(
      `Postgres didn't start. The end of ${logFile}:\n${await readEndOfLog(logFile)}`,
    );
  }
}

async function readEndOfLog(
  logFile: string,
): Promise<string> {
  if (!existsSync(logFile)) return "(nothing)";
  const log = await readFile(logFile, "utf8");
  return log
    .trim()
    .split("\n")
    .slice(-LOG_LINES_TO_SHOW)
    .join("\n");
}
