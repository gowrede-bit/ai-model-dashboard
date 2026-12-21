# About ModelPulse desktop

**ModelPulse** is the AI model pricing dashboard. This desktop app is a thin shell that opens the live dashboard in its own window.

## What the app does

- Opens `https://sapthagiri.tail8fb3df.ts.net/` in a dedicated Electron window
- Reloads on F5 / Ctrl+R so you always see the latest server data
- Lets sign-in and Razorpay payments work inside the window for trusted hosts
- Opens every other link in your system browser
- Runs as a single instance

## What the app does NOT contain

- No product source code
- No dashboard data
- No API keys or credentials

All logic lives on the Windows box. The shell is only a window onto the live site.

## Platforms

Windows 10/11 (x64, ARM64), macOS (Apple Silicon, Intel), Linux (x64, ARM64).

## Beta

Free during beta. Builds are unsigned — see the README for first-launch notes.
