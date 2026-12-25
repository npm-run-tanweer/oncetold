/**
 * Who a request is for. A person uses the website. A
 * connection is an assistant or an add-on key that a
 * person has connected.
 */
export type RequestIdentity =
  | { kind: "person"; personId: string }
  | { kind: "connection"; connectionId: string };
