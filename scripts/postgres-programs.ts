import { chmod } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

interface PostgresPackage {
  initdb: string;
  pg_ctl: string;
  postgres: string;
}

interface LinksScript {
  hydrateSymlinks: () => Promise<void>;
}

const EXECUTABLE = 0o755;

/**
 * The Postgres that Bun installs for this computer. The
 * package can also start and stop it, but on Windows it
 * does so by force, which can block the next start.
 */
export async function findPostgresPrograms() {
  const address = findPackage();
  const programs = (await import(
    address.href
  )) as PostgresPackage;
  if (process.platform !== "win32") {
    await completeInstallation(address, programs);
  }
  return {
    creationProgram: programs.initdb,
    controlProgram: programs.pg_ctl,
  };
}

function findPackage(): URL {
  const systemName =
    process.platform === "win32"
      ? "windows"
      : process.platform;
  const { resolve } = createRequire(import.meta.url);
  try {
    return pathToFileURL(
      createRequire(resolve("embedded-postgres")).resolve(
        `@embedded-postgres/${systemName}-${process.arch}`,
      ),
    );
  } catch {
    throw new Error(
      "There is no ready-made Postgres for this computer. Install Postgres yourself, fill in its addresses in .env.local and leave LOCAL_DATABASE_FOLDER empty.",
    );
  }
}

/**
 * macOS and Linux need two things that Bun leaves out when
 * it skips a package's install script.
 */
async function completeInstallation(
  address: URL,
  programs: PostgresPackage,
): Promise<void> {
  const linksScript = new URL(
    "../scripts/hydrate-symlinks.js",
    address,
  );
  const { hydrateSymlinks } = (await import(
    linksScript.href
  )) as LinksScript;
  await hydrateSymlinks();
  for (const program of [
    programs.initdb,
    programs.pg_ctl,
    programs.postgres,
  ]) {
    await chmod(program, EXECUTABLE);
  }
}
