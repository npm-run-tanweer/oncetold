import { describe, expect, it } from "vitest";

import { SecretDetectionService } from "./secret-detection.service";

const secretDetection = new SecretDetectionService();

/** Put together here, so that no real-looking key is in the code. */
const fakeGithubToken = `ghp_${"a1B2c3D4e5F6g7H8i9J0".repeat(2).slice(0, 36)}`;
const fakeSlackToken = `xoxb-123456789012-1234567890123-${"AbCdEf123456".repeat(2)}`;

describe("texts that must be refused", () => {
  it.each([
    ["password", "The admin password is hunter2"],
    ["password", "Wifi password: Tr0ub4dor&3"],
    ["password", "Staging password = 'correct-Horse'"],
    ["password", "The door PIN is 4821"],
    ["password", "My phone passcode is 993311."],
    ["password", "पासवर्ड है Goa2027"],
    [
      "password",
      "The password for the staging server is Tr0ub4dor&3",
    ],
    [
      "password",
      "The Wi-Fi password at the office is Sunshine2024",
    ],
    ["password", "Password for the router: Blue42Horse!"],
    [
      "password",
      "The admin password was changed to Blue42Horse!",
    ],
    ["password", "Our Wi-Fi password is now Sunshine2024"],
    ["password", "Router password Blue42Horse!"],
    ["password", "Server login: admin / Blue42Horse!"],
    ["password", "The PIN for the office door is 4821"],
    ["password", "Password: letmein"],
    ["payment_card", "My card is 4111.1111.1111.1111"],
    ["identity_number", "SSN 536904399"],
    ["identity_number", "Passport number is Z1234567"],
    [
      "access_key",
      "The API key for the map service is 8f14e45fceea167a5a36",
    ],
    [
      "access_key",
      "The API key for Stripe is 9f8a7b6c5d4e3f2a1b0c",
    ],
    ["payment_card", "Pay with 4111 1111 1111 1111"],
    ["payment_card", "Card 5555-5555-5555-4444, exp 12/27"],
    ["payment_card", "Amex 378282246310005"],
    ["identity_number", "Aadhaar 2341 2341 2346"],
    ["identity_number", "PAN is ABCPE1234F"],
    ["identity_number", "SSN 536-90-4399"],
    ["access_key", `Use ${fakeGithubToken} for the build`],
    ["access_key", `Slack bot ${fakeSlackToken}`],
    ["access_key", `AWS id AKIA${"Q7R8S9T0".repeat(2)}`],
    ["access_key", "The API key is 9f8a7b6c5d4e3f2a1b0c"],
    [
      "access_key",
      "-----BEGIN RSA PRIVATE KEY----- MIIEow",
    ],
    [
      "access_key",
      "Database mongodb://admin:s3cretPass@db.example.com/app",
    ],
  ])("%s: %s", async (kind, text) => {
    expect(await secretDetection.findSecret(text)).toBe(
      kind,
    );
  });
});

describe("texts that must pass", () => {
  it.each([
    "Launch is on 12 April 2027, because app review is slow",
    "Call Priya on +91 98765 43210 about marketing",
    "The office number is (020) 2553-1234",
    "Order 1234567890123456 arrives on Monday",
    "Invoice INV-2027-000123 is for 5,00,000 rupees",
    "The bug was fixed in commit 9fceb02d0ae598e95dc970b74767f19372d61af8",
    "The password is reset every 90 days",
    "Password rules: 12 characters or more",
    "The password is 12 characters long",
    "Sign-in is passwordless",
    "Decide on the password policy",
    "The pin is made of steel",
    "Passwords are stored in a password manager",
    "Our secret is good service",
    "The access key is kept in the safe",
    "Meeting on 2027-04-12 from 10:30 to 11:45",
    "The API key is kept by Rahul",
    "The token: rename it to session",
    "Parcel 9400 1000 0000 0000 0000 00 is on its way",
    "The database is MongoDB, because our data fits documents cleanly",
    "予算は五十万円です",
    "Our password manager is 1Password",
    "The password for staging is in 1Password",
    "The password for the app is reset every 90 days",
    "The password for this app2 page is due in April",
    "Login: Google / GitHub",
    "The password reset flow uses MongoDB8",
    "Password: required",
    "The pin on the map is 2,000 metres from the club",
    "The passport office opens at 10 on 12 April 2027",
    "Clubs at 12.5 and 14.75 km, 4111 people in all",
  ])("%s", async (text) => {
    expect(
      await secretDetection.findSecret(text),
    ).toBeNull();
  });
});

describe("the reason for a refusal", () => {
  it("names the kind of secret and never repeats it", async () => {
    const reason = await secretDetection.describeRefusal(
      "The admin password is hunter2",
    );

    expect(reason).toBe(
      "It looks like it contains a password, and secrets can't be stored here.",
    );
  });
});
