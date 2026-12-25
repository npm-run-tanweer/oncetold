import { describe, expect, it } from "vitest";

import { readEnvironment } from "./environment";

const LOCAL_SETTINGS = {
  APPLICATION_URL: "http://localhost:3000",
  AUTHENTICATION_SECRET: "a".repeat(32),
  MONGODB_URI: "mongodb://127.0.0.1:27017/oncetold",
};
const EMAIL_SETTINGS = {
  EMAIL_SERVER_URL:
    "smtps://user:password@mail.example.com",
  EMAIL_FROM_ADDRESS: "hello@example.com",
};
const PUBLIC_SETTINGS = {
  ...LOCAL_SETTINGS,
  ...EMAIL_SETTINGS,
  APPLICATION_URL: "https://facts.example.com/",
};

describe("the settings", () => {
  it("name what is missing", () => {
    expect(() =>
      readEnvironment({
        ...LOCAL_SETTINGS,
        AUTHENTICATION_SECRET: "too short",
        MONGODB_URI: undefined,
      }),
    ).toThrow(/AUTHENTICATION_SECRET, MONGODB_URI/);
  });

  it("need no way to send codes on this computer", () => {
    const environment = readEnvironment(LOCAL_SETTINGS);

    expect(environment.email).toBeNull();
    expect(environment.addOn).toEqual({
      command: "npx oncetold",
      installCommand: "npm install --global oncetold",
      marketplace: "oncetold/oncetold",
    });
  });

  it("have to be safe on a public address", () => {
    expect(() =>
      readEnvironment({
        ...PUBLIC_SETTINGS,
        APPLICATION_URL:
          PUBLIC_SETTINGS.APPLICATION_URL.replace(
            "https:",
            "http:",
          ),
      }),
    ).toThrow(/https/);
    expect(() =>
      readEnvironment({
        ...PUBLIC_SETTINGS,
        EMAIL_FROM_ADDRESS: "",
      }),
    ).toThrow(/Nobody could sign in/);
  });

  it("never name an add-on that isn't published", () => {
    expect(
      readEnvironment({
        ...PUBLIC_SETTINGS,
        ADD_ON_PACKAGE: "facts-add-on",
      }).addOn,
    ).toBeNull();
    expect(
      readEnvironment({
        ...PUBLIC_SETTINGS,
        ADD_ON_PACKAGE: "facts-add-on",
        ADD_ON_MARKETPLACE: "someone/facts-add-on",
      }).addOn,
    ).toEqual({
      command: "npx facts-add-on",
      installCommand: "npm install --global facts-add-on",
      marketplace: "someone/facts-add-on",
    });
  });

  it("read addresses in any way of writing them", () => {
    const environment = readEnvironment({
      ...PUBLIC_SETTINGS,
      ALLOWED_SIGN_UP_EMAILS: " Ana@Example.com,, b@c.de ",
    });

    expect(environment.applicationUrl).toBe(
      "https://facts.example.com",
    );
    expect(environment.connectorUrl).toBe(
      "https://facts.example.com/mcp",
    );
    expect(environment.allowedSignUpEmails).toEqual([
      "ana@example.com",
      "b@c.de",
    ]);
  });

  it("supports Brevo API key when configured", () => {
    const environment = readEnvironment({
      ...LOCAL_SETTINGS,
      APPLICATION_URL: "https://facts.example.com",
      BREVO_API_KEY: "xkeysib-example",
      EMAIL_FROM_ADDRESS: "hello@example.com",
    });

    expect(environment.email).toEqual({
      provider: "brevo",
      apiKey: "xkeysib-example",
      fromAddress: "hello@example.com",
    });
  });
});
