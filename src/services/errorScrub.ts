/**
 * Scrubbing, in the browser.
 *
 * ## Why the browser scrubs at all
 *
 * The server scrubs too — defence in depth, and because a report can arrive from a client
 * that is not this one. But the browser is the only place that knows the **full** message.
 * An error message can contain anything the program put in it, and a provider that rejects a
 * key routinely echoes the key back in the body. Scrubbing in the browser means the secret
 * never crosses the network, so there is nothing to leak from the log file, the request log
 * or a proxy in between.
 *
 * The patterns are the same ones the server uses, and they are kept in step deliberately:
 * a secret masked on one side and not the other is a secret that still leaks.
 */

/** The secret shapes worth masking. */
const SECRET_PATTERNS: RegExp[] = [
  // `sk-…`, `gsk_…`, `r8_…` and friends: an OpenAI-style or Groq-style key.
  /\b(sk|gsk|r8|xai|key|token)[-_][A-Za-z0-9_-]{12,}\b/g,
  // A bearer token in a header the app may have included in a message.
  /\bBearer\s+[A-Za-z0-9._~+/-]{12,}=*/g,
  // `api_key=…`, `token: …`, `"key":"…"`.
  /\b(api[_-]?key|access[_-]?token|secret|password)\b(\s*[:=]\s*)("?)[^\s"',}]{8,}\3/gi,
  // A long opaque string that looks like a credential, whatever it is called.
  /\b[A-Za-z0-9_-]{40,}\b/g
];

/**
 * Mask anything that looks like a credential.
 *
 * The last pattern is deliberately broad: it will occasionally mask a long hash or a base64
 * blob that is not a secret. That is the right way to be wrong here — a masked log line is
 * a small loss, and a leaked key is not.
 */
export function scrubSecrets(text: string): string {
  if (typeof text !== 'string') return '';
  let out = text;
  for (const pattern of SECRET_PATTERNS) {
    out = out.replace(pattern, (match) => {
      // Keep the first few characters so the shape of the value is still diagnosable.
      return `${match.slice(0, 4)}…[masked]`;
    });
  }
  return out;
}
