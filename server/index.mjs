/**
 * Standalone server: the built app plus the local measurement service, on one origin.
 *
 * `npm run dev` gets the same API through Vite middleware, but that only helps while developing.
 * This is the entry point for actually *using* the dashboard: it serves `dist/` and the `/api/*`
 * routes together, so the page and the service share an origin and the browser needs no CORS
 * exception to talk to it.
 *
 * Binds to 127.0.0.1 by default. The measurement service spends API credit on request, so it must
 * not be reachable from the network unless someone asks for that deliberately with `HOST=0.0.0.0`
 * — which is what you do when this machine *is* the server for a published site.
 *
 * Note that raising the bind address does not widen the measurement API: `hostIsLocal` in
 * `api.mjs` still refuses every `/api/*` route whose `Host` is not loopback, so a remote visitor
 * gets the app and the account service and nothing else. The key vault stays on this machine.
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { handleApiRequest } from './api.mjs';
import { createCloudServices } from './cloud/index.mjs';
import { loadDotEnv } from './env.mjs';
import { providersWithVaultKeys } from './keyVault.mjs';
import { providersWithEnvKeys } from './providerKeys.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST_DIR = join(ROOT, 'dist');
const HOST = (process.env.HOST ?? '127.0.0.1').trim() || '127.0.0.1';
const PORT = Number(process.env.PORT ?? 4173);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8'
};

/**
 * Resolve a request path inside `dist`, refusing anything that escapes it.
 *
 * `normalize` collapses `..` before the prefix check, so `/../../etc/passwd` cannot walk out of
 * the served directory.
 */
function resolveStaticPath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const safe = normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  return join(DIST_DIR, safe);
}

async function sendFile(res, filePath) {
  const body = await readFile(filePath);
  res.writeHead(200, {
    'content-type': MIME_TYPES[extname(filePath).toLowerCase()] ?? 'application/octet-stream',
    'content-length': body.length
  });
  res.end(body);
}

async function serveStatic(req, res) {
  const requested = resolveStaticPath(req.url ?? '/');

  try {
    const info = await stat(requested);
    if (info.isFile()) {
      await sendFile(res, requested);
      return;
    }
  } catch {
    // Fall through to the SPA entry point below.
  }

  // Single-page app: any unmatched path renders the app shell.
  try {
    await sendFile(res, join(DIST_DIR, 'index.html'));
  } catch {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('dist/index.html is missing — run `npm run build` first.');
  }
}

async function main() {
  loadDotEnv(ROOT);

  try {
    await stat(join(DIST_DIR, 'index.html'));
  } catch {
    console.error('[modelpulse] No build found in dist/. Run `npm run build` first.');
    process.exitCode = 1;
    return;
  }

  const cloud = await createCloudServices({ rootDir: ROOT, env: process.env });

  const server = createServer(async (req, res) => {
    try {
      // Accounts first: they are the one surface that must answer on a published hostname, and
      // `/auth-api/*` carries its own origin policy rather than inheriting the local-only guard.
      const handledAuth = await cloud.handleAuthRequest(req, res);
      if (handledAuth) return;

      // The assistant is published-host too, with its own prefix and its own guards.
      const handledAssistant = await cloud.handleAssistantRequest(req, res);
      if (handledAssistant) return;

      const handled = await handleApiRequest(req, res);
      if (handled) return;
      await serveStatic(req, res);
    } catch (err) {
      console.error('[modelpulse] Unhandled request error:', err);
      if (!res.headersSent) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
      }
      res.end(JSON.stringify({ ok: false, reason: 'Internal server error.' }));
    }
  });

  server.listen(PORT, HOST, () => {
    const envKeys = providersWithEnvKeys();
    const vaultKeys = providersWithVaultKeys();
    console.log(`\n  ModelPulse AI — app + measurement service + accounts`);
    console.log(`  ➜  http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}/\n`);
    console.log(
      vaultKeys.length > 0
        ? `  ${vaultKeys.length} key(s) in the machine vault: ${vaultKeys.join(', ')}`
        : '  Machine vault is empty — keys you save in the app are stored here, so every browser on this machine has them.'
    );
    if (envKeys.length > 0) console.log(`  .env keys detected for: ${envKeys.join(', ')}`);

    console.log(`\n  Accounts`);
    console.log(`  ➜  ${cloud.store.countUsers()} account(s) in ${cloud.dbPath}`);
    console.log(`  ➜  code delivery: ${cloud.mailer.describe()}`);
    console.log(
      `  ➜  Google sign-in: ${
        cloud.google.configured ? 'on' : 'off — set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET'
      }`
    );
    console.log(
      `  ➜  GitHub sign-in: ${
        cloud.github.configured ? 'on' : 'off — set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET'
      }`
    );
    console.log(
      `  ➜  Microsoft sign-in: ${
        cloud.microsoft.configured
          ? `on (tenant: ${cloud.microsoft.tenant})`
          : 'off — set MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET'
      }`
    );
    if (cloud.mailer.delivery === 'console') {
      console.log(
        '  ➜  no SMTP configured, so sign-in codes print here. Add SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS\n' +
          '     to .env to email them to real visitors instead.'
      );
    }
    if (HOST !== '127.0.0.1' && HOST !== 'localhost') {
      console.log(
        `\n  ⚠  Bound to ${HOST}: anyone who can reach this port can sign up. The measurement API and the\n` +
          `     key vault remain loopback-only.`
      );
    }

    // The assistant answers on the same host the accounts do, so it is reported beside them.
    if (cloud.assistant.config.configured) {
      const search = cloud.assistant.web.describe();
      console.log(
        `\n  Assistant\n` +
          `  ➜  ${cloud.assistant.config.provider} / ${cloud.assistant.config.model} (override with ASSISTANT_MODEL)\n` +
          `  ➜  web search: ${search.provider}${search.keyless ? ' (keyless)' : ''}`
      );
    } else {
      console.log(
        '\n  Assistant\n' +
          '  ➜  off — no provider key found. Add one (OpenRouter, OpenAI or Anthropic) and it switches on.'
      );
    }
    console.log('');
  });

  /**
   * Take one last backup before going down.
   *
   * `SIGINT` is what Ctrl-C sends, which is how this server will actually be stopped most days;
   * without this the newest backup could be six hours stale.
   */
  let shuttingDown = false;
  const shutdown = async (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`\n  ${signal} — saving a final backup…`);
    await cloud.runBackup().catch(() => {});
    server.close(() => {
      cloud.close();
      process.exit(0);
    });
    // Do not hang forever on a stuck connection.
    setTimeout(() => {
      cloud.close();
      process.exit(0);
    }, 3000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main();
