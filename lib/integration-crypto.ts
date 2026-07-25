import "server-only";
import { createCipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

function signingSecret() {
  const secret = process.env.APPOINTMENT_TOKEN_SECRET;
  if (!secret) throw new Error("Appointment token secret is missing.");
  return secret;
}

export function createOAuthState(payload: Record<string, string>) {
  const encoded = Buffer.from(JSON.stringify({ ...payload, exp: String(Date.now() + 10 * 60_000) })).toString("base64url");
  const signature = createHmac("sha256", signingSecret()).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifyOAuthState(state: string) {
  const [encoded, signature] = state.split(".");
  if (!encoded || !signature) throw new Error("Invalid OAuth state.");
  const expected = createHmac("sha256", signingSecret()).update(encoded).digest("base64url");
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) throw new Error("Invalid OAuth state.");
  const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as Record<string, string>;
  if (Number(payload.exp) < Date.now()) throw new Error("Expired OAuth state.");
  return payload;
}

export function encryptIntegrationSecret(secret: string) {
  const encodedKey = process.env.INTEGRATION_ENCRYPTION_KEY;
  if (!encodedKey) throw new Error("Integration encryption key is missing.");
  const key = Buffer.from(encodedKey, "base64");
  if (key.byteLength !== 32) throw new Error("Integration encryption key must be 32 bytes.");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return {
    secret_ciphertext: ciphertext.toString("base64"),
    secret_iv: iv.toString("base64"),
    secret_tag: cipher.getAuthTag().toString("base64"),
  };
}
