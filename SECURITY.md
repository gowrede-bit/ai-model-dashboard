# Security

## No source code, no secrets

This repository contains **no source code**, no product data, and no API keys or credentials. The desktop shell source lives in a private repository, and all dashboard logic runs on the Windows box.

## Unsigned beta builds

All builds in this repo are **unsigned** during beta:

- **Windows** — SmartScreen shows "Windows protected your PC" → click **More info → Run anyway**
- **macOS** — Gatekeeper blocks first launch → right-click ModelPulse → **Open** → **Open** again
- **Linux** — AppImage requires `chmod +x`; deb installs normally

No code-signing certificate is configured yet. If you build from the private source, you are responsible for your own signing.

## Reporting a security concern

Do **not** post keys, tokens, credentials, or private dashboard data in issues. Open an issue describing the problem without sensitive values, and we will respond through a private channel.

## Scope

This repo covers only the desktop shell downloads. The live dashboard (`https://sapthagiri.tail8fb3df.ts.net/`) is operated separately on the Windows box.
