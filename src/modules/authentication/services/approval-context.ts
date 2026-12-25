import { AsyncLocalStorage } from "node:async_hooks";

/**
 * Carries the connection a person has just approved to the
 * sign-in library, which asks for it while it knows only
 * the person and the browser session. The value belongs to
 * one request, so two open tabs can't swap connections.
 */
export class ApprovalContext {
  private readonly storage = new AsyncLocalStorage<{
    connectionId: string;
  }>();

  runWithConnection<Result>(
    connectionId: string,
    work: () => Promise<Result>,
  ): Promise<Result> {
    return this.storage.run({ connectionId }, work);
  }

  readConnectionId(): string | undefined {
    return this.storage.getStore()?.connectionId;
  }
}
