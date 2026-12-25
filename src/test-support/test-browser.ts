import type { EmailMessage } from "@/modules/authentication/types/authentication.types";
import type { Application } from "@/server/create-application";

const CODE_PATTERN = /\b\d{6}\b/;

/** A browser without a window: it keeps cookies. */
export class TestBrowser {
  private readonly cookies = new Map<string, string>();

  constructor(
    private readonly application: Application,
    private readonly origin: string,
    private readonly emails: EmailMessage[],
  ) {}

  /** What a browser sends along by itself. */
  createHeaders(): Record<string, string> {
    return {
      Origin: this.origin,
      Cookie: [...this.cookies]
        .map(([name, value]) => `${name}=${value}`)
        .join("; "),
    };
  }

  async request(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<Response> {
    const response = await this.application.answer(
      new Request(new URL(path, this.origin), {
        method,
        redirect: "manual",
        headers: {
          ...this.createHeaders(),
          ...(body !== undefined && {
            "Content-Type": "application/json",
          }),
        },
        body:
          body === undefined
            ? undefined
            : JSON.stringify(body),
      }),
    );
    this.keepCookies(response);
    return response;
  }

  /** Reads JSON and fails on anything but success. */
  async read<Result>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<Result> {
    const response = await this.request(method, path, body);
    if (!response.ok) {
      throw new Error(
        `${method} ${path} answered ${response.status}: ${await response.text()}`,
      );
    }
    return (
      response.status === 204
        ? undefined
        : await response.json()
    ) as Result;
  }

  /** Signs up or in with a code sent by email. */
  async signIn(
    email: string,
    signedRequest?: string,
  ): Promise<{ redirect?: boolean; url?: string }> {
    await this.read(
      "POST",
      "/api/authentication/email-otp/send-verification-otp",
      { email, type: "sign-in" },
    );
    const code = this.emails
      .findLast(
        (message) =>
          message.recipient === email.toLowerCase(),
      )
      ?.text.match(CODE_PATTERN)?.[0];
    return this.read(
      "POST",
      "/api/authentication/sign-in/email-otp",
      {
        email,
        otp: code,
        ...(signedRequest !== undefined && {
          oauth_query: signedRequest,
        }),
      },
    );
  }

  private keepCookies(response: Response): void {
    for (const cookie of response.headers.getSetCookie()) {
      const [pair = "", ...attributes] = cookie.split(";");
      const separator = pair.indexOf("=");
      const name = pair.slice(0, separator);
      const isRemoved = attributes.some(
        (attribute) =>
          attribute.trim().toLowerCase() === "max-age=0",
      );
      if (isRemoved) this.cookies.delete(name);
      else {
        this.cookies.set(name, pair.slice(separator + 1));
      }
    }
  }
}
