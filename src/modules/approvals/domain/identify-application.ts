import { cleanText } from "@/common/text/clean-text";
import { createNameKey } from "@/common/text/comparison-keys";
import { limits } from "@/configuration/limits";

import type { ApplicationIdentity } from "../types/approvals.types";

/**
 * Assistants we know, by the address that people return to.
 * An app chooses its own name, so a name proves nothing.
 */
const KNOWN_ASSISTANTS = [
  { name: "Claude", hosts: ["claude.ai", "claude.com"] },
  {
    name: "ChatGPT",
    hosts: ["chatgpt.com", "chat.openai.com"],
  },
  { name: "Gemini", hosts: ["gemini.google.com"] },
  { name: "Grok", hosts: ["grok.com", "x.ai"] },
];

const HOSTS_ON_THIS_COMPUTER = new Set([
  "localhost",
  "127.0.0.1",
  "[::1]",
]);

const WEB_PROTOCOLS = new Set(["https:", "http:"]);

const UNNAMED_APPLICATION = "An app without a name";

export function identifyApplication(
  requestedName: string | null,
  redirectAddress: string,
): ApplicationIdentity {
  const address = new URL(redirectAddress);
  const knownAssistant =
    address.protocol === "https:"
      ? KNOWN_ASSISTANTS.find(({ hosts }) =>
          hosts.some((host) =>
            belongsToHost(address.hostname, host),
          ),
        )
      : undefined;
  if (knownAssistant) {
    return {
      key: knownAssistant.name,
      name: knownAssistant.name,
      address: address.hostname,
      isRecognised: true,
      isOnThisComputer: false,
    };
  }

  const name =
    shorten(cleanText(requestedName ?? "")) ||
    UNNAMED_APPLICATION;
  // Desktop apps use this computer or an address of their
  // own, such as "cursor://".
  const isOnThisComputer =
    HOSTS_ON_THIS_COMPUTER.has(address.hostname) ||
    !WEB_PROTOCOLS.has(address.protocol);
  const place = isOnThisComputer
    ? "this computer"
    : address.host;
  return {
    key: `${createNameKey(name)} ${place}`,
    name,
    address: place,
    isRecognised: false,
    isOnThisComputer,
  };
}

function belongsToHost(
  hostname: string,
  host: string,
): boolean {
  return hostname === host || hostname.endsWith(`.${host}`);
}

function shorten(name: string): string {
  return [...name]
    .slice(0, limits.connectionLabelCharacters)
    .join("")
    .trim();
}
