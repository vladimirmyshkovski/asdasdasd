import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * gRPC metadata key carrying the gateway-signed tenant context.
 *
 * auth-service trusts the `organizationId` in a request payload; the signature
 * is what makes that trust explicit — only a holder of the shared secret can
 * produce a value the service accepts.
 */
export const INTERNAL_CONTEXT_HEADER = "x-internal-context";

/** How long a signed context stays valid. */
export const INTERNAL_CONTEXT_TTL_MS = 60_000;

/** Tolerance for clock drift between gateway and service. */
export const INTERNAL_CONTEXT_CLOCK_SKEW_MS = 30_000;

export interface InternalContext {
  organizationId: string;
  /** Account that performed the call; absent on tokens minted before it existed. */
  accountId?: string;
  exp: number;
}

function sign(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

/**
 * Create `body.signature` for the tenant and the acting account, valid for
 * `INTERNAL_CONTEXT_TTL_MS`. `accountId` is optional so a caller that only
 * knows the tenant can still mint a token; services treat it as the actor.
 */
export function signInternalContext(
  organizationId: string,
  secret: string,
  accountId?: string,
  now: number = Date.now(),
): string {
  const body = Buffer.from(
    JSON.stringify({
      organizationId,
      accountId,
      exp: now + INTERNAL_CONTEXT_TTL_MS,
    }),
  ).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

/** Verify a token; `null` means tampered, malformed, expired or signed with another secret. */
export function verifyInternalContext(
  token: string,
  secret: string,
  now: number = Date.now(),
): InternalContext | null {
  const separator = token.lastIndexOf(".");
  if (separator <= 0 || separator === token.length - 1) {
    return null;
  }
  const body = token.slice(0, separator);
  const provided = Buffer.from(token.slice(separator + 1));
  const expected = Buffer.from(sign(body, secret));
  if (
    provided.length !== expected.length ||
    !timingSafeEqual(provided, expected)
  ) {
    return null;
  }
  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as Partial<InternalContext>;
    if (typeof payload.organizationId !== "string" || !payload.organizationId) {
      return null;
    }
    if (
      typeof payload.exp !== "number" ||
      payload.exp < now - INTERNAL_CONTEXT_CLOCK_SKEW_MS
    ) {
      return null;
    }
    return {
      organizationId: payload.organizationId,
      accountId:
        typeof payload.accountId === "string" && payload.accountId
          ? payload.accountId
          : undefined,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}
