import {
  type ChildProcessWithoutNullStreams,
  spawn,
} from "node:child_process";
import path from "node:path";

const ADD_ON_FOLDER = path.join(import.meta.dirname, "..");

interface RunOptions {
  /** Where the program is started. */
  folder: string;
  input?: string;
  settings?: Record<string, string>;
}

export interface RunResult {
  output: string;
  errors: string;
  exitCode: number | null;
  seconds: number;
}

export interface RunningProgram {
  child: ChildProcessWithoutNullStreams;
  finished: Promise<RunResult>;
  /** What it has printed so far. */
  readOutput: () => string;
  readErrors: () => string;
}

/** Runs one of the add-on's files as its own program. */
export function runFile(
  file: string,
  words: string[],
  options: RunOptions,
): Promise<RunResult> {
  const { child, finished } = startFile(
    file,
    words,
    options,
  );
  child.stdin.end(options.input);
  return finished;
}

/** The same, for a program that waits for something. */
export function startFile(
  file: string,
  words: string[],
  options: RunOptions,
): RunningProgram {
  return startProgram(
    process.execPath,
    [path.join(ADD_ON_FOLDER, file), ...words],
    options,
  );
}

/** Runs a command line as the tools do, through a shell. */
export function runInShell(
  commandLine: string,
  options: RunOptions,
): Promise<RunResult> {
  const { child, finished } = startProgram(
    commandLine,
    [],
    options,
    true,
  );
  child.stdin.end(options.input);
  return finished;
}

function startProgram(
  program: string,
  words: string[],
  { folder, settings }: RunOptions,
  isShellUsed = false,
): RunningProgram {
  const startedAt = Date.now();
  const child = spawn(program, words, {
    cwd: folder,
    shell: isShellUsed,
    env: {
      ...process.env,
      CLAUDE_PLUGIN_OPTION_KEY: "",
      ...settings,
    },
  });
  let output = "";
  let errors = "";
  child.stdout.on("data", (chunk) => {
    output += String(chunk);
  });
  child.stderr.on("data", (chunk) => {
    errors += String(chunk);
  });
  const finished = new Promise<RunResult>(
    (resolve, reject) => {
      child.on("error", reject);
      child.on("close", (exitCode) =>
        resolve({
          output,
          errors,
          exitCode,
          seconds: (Date.now() - startedAt) / 1000,
        }),
      );
    },
  );
  return {
    child,
    finished,
    readOutput: () => output,
    readErrors: () => errors,
  };
}
