#!/usr/bin/env node
/**
 * Localhost OAuth setup sheet.
 *
 *   node scripts/oauth-setup.mjs
 *   node scripts/oauth-setup.mjs --port 5173        # npm run dev uses Vite's port
 *   node scripts/oauth-setup.mjs --json
 *
 * It reads `.env`, reports which providers are configured, and prints the exact redirect URIs and
 * env names to paste into each provider's console. It does not create the apps and it makes no
 * network calls: the console step needs your account, and this script is the checklist.
 */
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = Number(portIndex !== -1 ? args[portIndex + 1] : process.env.PORT ?? 4173) || 4173;
const JSON_OUT = args.includes('--json');

const { loadDotEnv } = await import(pathToFileURL(`${ROOT}/server/env.mjs`).href);
loadDotEnv(ROOT);

const base = `http://localhost:${port}`;
const configured = (value) => typeof value === 'string' && value.trim() !== '';

const providers = [
  {
    name: 'Google',
    env: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REDIRECT_URI'],
    redirect: process.env.GOOGLE_REDIRECT_URI || `${base}/auth-api/google/callback`,
    ready: configured(process.env.GOOGLE_CLIENT_ID) && configured(process.env.GOOGLE_CLIENT_SECRET),
    console: 'https://console.cloud.google.com/apis/credentials',
    steps: [
      'Create or select a Google Cloud project.',
      'OAuth consent screen → External → add the app name, support email and your domain.',
      'Credentials → Create credentials → OAuth client ID → Web application.',
      `Authorized JavaScript origins: ${base}`,
      `Authorized redirect URI: ${process.env.GOOGLE_REDIRECT_URI || `${base}/auth-api/google/callback`}`,
      'Copy the client ID and secret into .env as GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.'
    ]
  },
  {
    name: 'GitHub',
    env: ['GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET', 'GITHUB_REDIRECT_URI'],
    redirect: process.env.GITHUB_REDIRECT_URI || `${base}/auth-api/github/callback`,
    ready: configured(process.env.GITHUB_CLIENT_ID) && configured(process.env.GITHUB_CLIENT_SECRET),
    console: 'https://github.com/settings/developers',
    steps: [
      'Developer settings → OAuth Apps → New OAuth App.',
      `Homepage URL: ${base}`,
      `Authorization callback URL: ${process.env.GITHUB_REDIRECT_URI || `${base}/auth-api/github/callback`}`,
      'Generate a client secret, then copy both values into .env as GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.',
      'No extra scope is needed beyond the default profile and user:email.'
    ]
  },
  {
    name: 'Microsoft',
    env: ['MICROSOFT_CLIENT_ID', 'MICROSOFT_CLIENT_SECRET', 'MICROSOFT_TENANT', 'MICROSOFT_REDIRECT_URI'],
    redirect: process.env.MICROSOFT_REDIRECT_URI || `${base}/auth-api/microsoft/callback`,
    ready: configured(process.env.MICROSOFT_CLIENT_ID) && configured(process.env.MICROSOFT_CLIENT_SECRET),
    console: 'https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade',
    steps: [
      'App registrations → New registration.',
      `Redirect URI (Web): ${process.env.MICROSOFT_REDIRECT_URI || `${base}/auth-api/microsoft/callback`}`,
      'Certificates & secrets → New client secret → copy the value.',
      'Put both values in .env as MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.',
      'Leave MICROSOFT_TENANT=common unless you want to restrict sign-in to one tenant.'
    ]
  }
];

if (JSON_OUT) {
  console.log(JSON.stringify({ base, providers }, null, 2));
} else {
  console.log(`Localhost OAuth setup — base ${base}`);
  console.log('Use --port 5173 if you run `npm run dev`; the default 4173 is `npm run serve`.\n');
  for (const provider of providers) {
    console.log(`${provider.ready ? '✓ configured' : '· not configured'} — ${provider.name}`);
    console.log(`  console:  ${provider.console}`);
    console.log(`  redirect: ${provider.redirect}`);
    console.log(`  env:      ${provider.env.join(', ')}`);
    for (const step of provider.steps) console.log(`    - ${step}`);
    console.log('');
  }
  const ready = providers.filter((provider) => provider.ready).length;
  console.log(`${ready}/${providers.length} providers configured.`);
  console.log('After editing .env, restart the server and press the provider button on the sign-in dialog.');
  console.log('In dev, codes also echo in the terminal when SMTP is not configured.');
}