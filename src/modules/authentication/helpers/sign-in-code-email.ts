import {
  BRAND_INK,
  BRAND_MARK_QUARTERS,
  BRAND_MARK_TOLD,
  BRAND_VIOLET,
} from "@/configuration/brand";
import { durations } from "@/configuration/durations";
import { product } from "@/configuration/product";

import type { EmailMessage } from "../types/authentication.types";

const FONT_STACK =
  "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const BODY_COLOR = "#3f3a36";
const MUTED_COLOR = "#6f6761";
const BORDER_COLOR = "#e7e2dc";

export function writeSignInCodeEmail(
  recipient: string,
  code: string,
): EmailMessage {
  const minutes =
    durations.signInCode / durations.oneMinute;

  return {
    recipient,
    subject: `${code} is your ${product.name} sign-in code`,
    text: [
      `Hi there,`,
      `Your sign-in code is ${code}`,
      `This code will only be valid for the next ${minutes} minutes. If you didn't ask for it, you can ignore this email.`,
      `Thanks,\nThe ${product.name} team`,
    ].join("\n\n"),
    html: renderSignInCodeHtml({
      recipient,
      code,
      minutes,
    }),
  };
}

function renderSignInCodeHtml({
  recipient,
  code,
  minutes,
}: {
  recipient: string;
  code: string;
  minutes: number;
}): string {
  const safeName = escapeHtml(product.name);
  const safeRecipient = escapeHtml(recipient);
  const year = new Date().getUTCFullYear();
  const logoSvg = renderLogoSvg(28);
  const footerLogoSvg = renderLogoSvg(20);
  const digitCells = [...code]
    .map(
      (digit, index) => `
        <td style="padding-right:${index === code.length - 1 ? "0" : "10"}px;">
          <div style="width:52px;height:60px;line-height:58px;text-align:center;border:1.5px solid ${BRAND_VIOLET};border-radius:10px;background-color:#ffffff;color:${BRAND_VIOLET};font-family:${FONT_STACK};font-size:30px;font-weight:600;font-variant-numeric:tabular-nums;">
            ${escapeHtml(digit)}
          </div>
        </td>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(code)} is your ${safeName} sign-in code</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap');
      body, table, td, p, span, div {
        font-family: ${FONT_STACK};
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background-color:#f6f4f1;color:${BODY_COLOR};font-family:${FONT_STACK};-webkit-font-smoothing:antialiased;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f6f4f1;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#ffffff;border:1px solid ${BORDER_COLOR};border-radius:14px;overflow:hidden;">
            <tr>
              <td style="padding:32px 36px 24px 36px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="vertical-align:middle;padding-right:10px;">
                      ${logoSvg}
                    </td>
                    <td style="vertical-align:middle;font-family:${FONT_STACK};font-size:18px;font-weight:700;letter-spacing:-0.02em;color:${BRAND_INK};">
                      ${safeName}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 36px 32px 36px;font-family:${FONT_STACK};font-size:15px;line-height:1.6;color:${BODY_COLOR};">
                <p style="margin:0 0 18px 0;">Hi there,</p>
                <p style="margin:0 0 22px 0;">This is your verification code:</p>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;">
                  <tr>
                    ${digitCells}
                  </tr>
                </table>
                <p style="margin:0 0 24px 0;">
                  This code will only be valid for the next ${minutes} minutes. If you didn&rsquo;t ask for it, you can safely ignore this email.
                </p>
                <p style="margin:0;">
                  Thanks,<br />
                  The ${safeName} team
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 36px 28px 36px;border-top:1px solid ${BORDER_COLOR};font-family:${FONT_STACK};font-size:13px;line-height:1.55;color:${MUTED_COLOR};">
                <p style="margin:0 0 14px 0;">
                  This email was sent to <span style="color:${BRAND_VIOLET};font-weight:500;">${safeRecipient}</span>. If you didn&rsquo;t request this sign-in, no changes have been made to your account.
                </p>
                <p style="margin:0 0 20px 0;">
                  &copy; ${year} ${safeName}
                </p>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="vertical-align:middle;padding-right:8px;">
                      ${footerLogoSvg}
                    </td>
                    <td style="vertical-align:middle;font-family:${FONT_STACK};font-size:14px;font-weight:700;letter-spacing:-0.02em;color:${BRAND_INK};">
                      ${safeName}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function renderLogoSvg(size: number): string {
  const quarters = BRAND_MARK_QUARTERS.map(
    (path) => `<path d="${path}" fill="${BRAND_INK}" />`,
  ).join("");
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(product.name)}">${quarters}<path d="${BRAND_MARK_TOLD}" fill="${BRAND_VIOLET}" /></svg>`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
