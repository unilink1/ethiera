import { webcrypto } from "node:crypto";

const ALGORITHM = "AES-GCM";
const KEY_LENGTH = 256;
const IV_LENGTH = 12;
const TAG_LENGTH = 128;

function getEncryptionKey(): string {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error("ENCRYPTION_KEY environment variable is not set");
  }
  return key;
}

async function importKey(rawKey: string): Promise<webcrypto.CryptoKey> {
  const keyBuffer = Buffer.from(rawKey, "base64");
  if (keyBuffer.length !== 32) {
    throw new Error("ENCRYPTION_KEY must be a 32-byte base64-encoded string");
  }
  return webcrypto.subtle.importKey(
    "raw",
    keyBuffer,
    { name: ALGORITHM, length: KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );
}

/**
 * Encrypts plaintext using AES-256-GCM.
 * Returns a base64 string in format: iv:ciphertext (both base64-encoded).
 */
export async function encrypt(plaintext: string): Promise<string> {
  const key = await importKey(getEncryptionKey());
  const iv = webcrypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encoded = new TextEncoder().encode(plaintext);

  const cipherBuffer = await webcrypto.subtle.encrypt(
    { name: ALGORITHM, iv, tagLength: TAG_LENGTH },
    key,
    encoded
  );

  const ivBase64 = Buffer.from(iv).toString("base64");
  const cipherBase64 = Buffer.from(cipherBuffer).toString("base64");

  return `${ivBase64}:${cipherBase64}`;
}

/**
 * Decrypts a base64 string produced by encrypt().
 */
export async function decrypt(ciphertext: string): Promise<string> {
  const key = await importKey(getEncryptionKey());

  const [ivBase64, cipherBase64] = ciphertext.split(":");
  if (!ivBase64 || !cipherBase64) {
    throw new Error("Invalid ciphertext format");
  }

  const iv = Buffer.from(ivBase64, "base64");
  const cipherBuffer = Buffer.from(cipherBase64, "base64");

  const decryptedBuffer = await webcrypto.subtle.decrypt(
    { name: ALGORITHM, iv, tagLength: TAG_LENGTH },
    key,
    cipherBuffer
  );

  return new TextDecoder().decode(decryptedBuffer);
}
