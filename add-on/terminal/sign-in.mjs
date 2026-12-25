import { createHash, randomBytes } from "node:crypto";
import { hostname } from "node:os";

import { requireSafeAddress } from "../claude-code/service.mjs";
import {
  keepSignIn,
  requestTokens,
} from "./kept-sign-in.mjs";
import { openBrowser } from "./open-browser.mjs";
import { print, violet } from "./print.mjs";
import { readJson, sendRequest } from "./requests.mjs";
import {
  openReceiver,
  waitForCode,
} from "./return-address.mjs";

const CONNECTOR_PATH = "/mcp";
const SIGN_IN_PATH = "/api/authentication";
const DESCRIPTION_PATH = `/.well-known/oauth-authorization-server${SIGN_IN_PATH}`;
const ACCESS = "context offline_access";

/** The service cuts longer names itself. */
const LONGEST_NAME = 40;
/** As long as the service keeps a request, 30 minutes. */
const LONGEST_WAIT = 30 * 60 * 1000;
const RANDOM_BYTES = 32;

/**
 * Connects this terminal the way an assistant connects: the
 * person signs in on the website and picks the spaces.
 *
 * @param {string} address
 */
export async function signIn(address) {
  const service = await describeService(address);
  const terminalName = [...`Terminal on ${hostname()}`]
    .slice(0, LONGEST_NAME)
    .join("");
  const receiver = await openReceiver();
  try {
    const clientId = await registerTerminal(
      service,
      terminalName,
      receiver.address,
    );
    const state = createSecret();
    const verifier = createSecret();
    showApprovalAddress(
      createApprovalAddress(service, {
        client_id: clientId,
        redirect_uri: receiver.address,
        state,
        code_challenge: createHash("sha256")
          .update(verifier)
          .digest("base64url"),
      }),
    );
    const code = await waitForCode(
      receiver.server,
      {
        address: receiver.address,
        state,
        issuer: service.issuer,
      },
      LONGEST_WAIT,
    );
    const { tokens } = await requestTokens(
      service.tokenAddress,
      {
        grant_type: "authorization_code",
        code,
        code_verifier: verifier,
        client_id: clientId,
        redirect_uri: receiver.address,
        resource: service.connectorAddress,
      },
    );
    if (!tokens) {
      throw new Error(
        "The service didn't accept the sign-in. Run oncetold login again.",
      );
    }
    await keepSignIn({
      address: service.address,
      connectorAddress: service.connectorAddress,
      tokenAddress: service.tokenAddress,
      revocationAddress: service.revocationAddress,
      clientId,
      terminalName,
      ...tokens,
    });
    return terminalName;
  } finally {
    receiver.close();
  }
}

/**
 * Tells the service, so that nobody can renew a sign-in
 * that isn't used any more. False when that didn't work.
 *
 * @param {import("./kept-sign-in.mjs").SignIn} oldSignIn
 */
export async function revokeSignIn(oldSignIn) {
  try {
    const { isAccepted } = await sendRequest(
      oldSignIn.revocationAddress,
      {
        method: "POST",
        body: new URLSearchParams({
          token: oldSignIn.refreshToken,
          token_type_hint: "refresh_token",
          client_id: oldSignIn.clientId,
        }),
      },
    );
    return isAccepted;
  } catch {
    return false;
  }
}

/**
 * Every address has to belong to the service that the
 * person named, so nobody else can take part.
 *
 * @param {string} text
 */
async function describeService(text) {
  const { origin } = requireSafeAddress(text);
  const { body } = await sendRequest(
    `${origin}${DESCRIPTION_PATH}`,
  );
  const description = readJson(body);
  if (!description.issuer) {
    throw new Error(`There is no Oncetold at ${origin}.`);
  }
  const issuer = `${origin}${SIGN_IN_PATH}`;
  if (description.issuer !== issuer) {
    throw new Error(
      `The service at ${origin} has another address: ${description.issuer}. Sign in with that one.`,
    );
  }
  /** @param {string} name */
  const readAddress = (name) => {
    const address = requireSafeAddress(description[name]);
    if (address.origin !== origin) {
      throw new Error(
        `The service at ${origin} sends sign-ins somewhere else, so this stops here.`,
      );
    }
    return address.href;
  };
  return {
    address: origin,
    issuer,
    connectorAddress: `${origin}${CONNECTOR_PATH}`,
    approvalAddress: readAddress("authorization_endpoint"),
    registrationAddress: readAddress(
      "registration_endpoint",
    ),
    tokenAddress: readAddress("token_endpoint"),
    revocationAddress: readAddress("revocation_endpoint"),
  };
}

/**
 * @typedef {Awaited<ReturnType<typeof describeService>>} Service
 *
 * @param {Service} service
 * @param {string} terminalName
 * @param {string} returnAddress
 * @returns {Promise<string>}
 */
async function registerTerminal(
  service,
  terminalName,
  returnAddress,
) {
  const { body } = await sendRequest(
    service.registrationAddress,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        client_name: terminalName,
        redirect_uris: [returnAddress],
        grant_types: [
          "authorization_code",
          "refresh_token",
        ],
        response_types: ["code"],
        token_endpoint_auth_method: "none",
        scope: ACCESS,
      }),
    },
  );
  const { client_id: clientId } = readJson(body);
  if (typeof clientId !== "string") {
    throw new TypeError(
      `${service.address} doesn't accept new sign-ins right now. Try again in a minute.`,
    );
  }
  return clientId;
}

/**
 * @param {Service} service
 * @param {Record<string, string>} fields
 */
function createApprovalAddress(service, fields) {
  const address = new URL(service.approvalAddress);
  address.search = new URLSearchParams({
    response_type: "code",
    code_challenge_method: "S256",
    scope: ACCESS,
    resource: service.connectorAddress,
    prompt: "consent",
    ...fields,
  }).toString();
  return address.href;
}

/** @param {string} address */
function showApprovalAddress(address) {
  print("Sign in and pick what this terminal may open:");
  console.log(`\n${violet(address)}\n`);
  print(
    "No browser on this computer? Open the address on another one. At the end it shows a page that doesn't load. Copy the address of that page and paste it here.",
  );
  if (process.stdout.isTTY) openBrowser(address);
}

function createSecret() {
  return randomBytes(RANDOM_BYTES).toString("base64url");
}
