import { spawn } from "node:child_process";

/** @type {Record<string, string[]>} */
const OPENERS = {
  win32: ["rundll32", "url.dll,FileProtocolHandler"],
  darwin: ["open"],
};
const OTHER_OPENER = ["xdg-open"];

/**
 * Opens the address without a shell, so nothing in it can
 * run. If it doesn't work, the address is on the screen.
 *
 * @param {string} address
 */
export function openBrowser(address) {
  const [program = "", ...words] =
    OPENERS[process.platform] ?? OTHER_OPENER;
  const browser = spawn(program, [...words, address], {
    detached: true,
    stdio: "ignore",
  });
  browser.on("error", () => {});
  browser.unref();
}
