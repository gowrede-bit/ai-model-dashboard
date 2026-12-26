# ModelPulse — desktop app

**ModelPulse** is the AI model pricing dashboard. This repository is its public download page — releases only, no source code.

---

## What this site is

This is a **thin desktop shell** that opens the live ModelPulse dashboard in its own window. It is not the dashboard itself, and it contains no product code, no data, and no API keys. Everything you see — prices, provider gateways, sign-in, payments — is served live by the dashboard on the Windows box.

The app simply gives you a dedicated window so the dashboard is always one click away, without keeping a browser tab open.

## What we are tracking

ModelPulse measures AI provider gateways on a schedule and publishes the results:

- **Provider gateways** — 47 gateways measured every six hours, since 2026-11-15
- **Inference history** — model generation readings, public and key-free
- **Uptime history** — 30-day provider availability
- **Instrument report** — which instrument looked, how far it got, and what the provider said when it refused

Because the shell loads the live site, any change on the Windows box (new data, new UI, a paywall flag) appears on your next app launch or F5 / Ctrl+R reload. There is nothing to update on your machine.

---

## Download

Open **[Releases](../../releases/latest)** and pick the file for your system:

| System | Installer | Portable |
|---|---|---|
| **Windows 10/11 — x64** | `ModelPulse-Setup-1.0.0-x64.exe` | `ModelPulse-1.0.0-x64-portable.exe` |
| **Windows 11 — ARM64** | `ModelPulse-Setup-1.0.0-arm64.exe` | `ModelPulse-1.0.0-arm64-portable.exe` |
| **macOS — Apple Silicon** | `ModelPulse-1.0.0-mac-arm64.dmg` | — |
| **macOS — Intel** | `ModelPulse-1.0.0-mac-x64.dmg` | — |
| **Linux — x64** | `ModelPulse-1.0.0-linux-amd64.deb` | `ModelPulse-1.0.0-linux-x86_64.AppImage` |
| **Linux — ARM64** | `ModelPulse-1.0.0-linux-arm64.deb` | `ModelPulse-1.0.0-linux-arm64.AppImage` |

**Installer** — installs for your user and adds a desktop shortcut.  
**Portable** — a single file you run without installing anything.

---

## How to use it

1. Download the file for your system from **[Releases](../../releases/latest)**.
2. Install or run it (see first-launch notes below).
3. The app opens the live ModelPulse dashboard in its own window.
4. Press **F5** or **Ctrl+R** at any time to reload and see the latest data from the server.
5. Sign-in and Razorpay payments work inside the window for trusted hosts. Every other link opens your system browser.

### First launch notes (unsigned beta build)

The beta build is **not code-signed**, so each system shows its standard warning the first time:

- **Windows** — if you see *"Windows protected your PC"*: click **More info → Run anyway**.
- **macOS** — Gatekeeper blocks the first launch. Open **Applications**, right-click **ModelPulse**, choose **Open**, then **Open** again. If macOS says the app is damaged:
  `xattr -dr com.apple.quarantine /Applications/ModelPulse.app`
- **Linux (AppImage)** — make it executable and run it:
  `chmod +x ModelPulse-1.0.0-linux-x86_64.AppImage && ./ModelPulse-1.0.0-linux-x86_64.AppImage`
  If your distribution restricts user namespaces, run it with `--no-sandbox`.
- **Linux (deb)** — `sudo apt install ./ModelPulse-1.0.0-linux-amd64.deb`

---

## Live Metrics Extension (MCP)

Read live ModelPulse metrics inside your AI coding tool — OpenCode, Claude Code, Cursor, Windsurf, or any MCP-compatible client. The extension is an MCP stdio server that exposes TTFT, tokens per second, gateway RTT, uptime and cost estimates from the live dashboard.

**[Download the extension](../../releases/download/extension-v1.0.0/modelpulse-extension-1.0.0.zip)** · [tar.gz](../../releases/download/extension-v1.0.0/modelpulse-extension-1.0.0.tar.gz) · [Install guide](../../releases/download/extension-v1.0.0/INSTALL.md)

Requires **Node.js 20+**. No npm install or build step:

```bash
unzip modelpulse-extension-1.0.0.zip
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node modelpulse-extension/mcp-metrics.mjs
```

Then point your MCP client at `node /absolute/path/to/modelpulse-extension/mcp-metrics.mjs`. Templates for OpenCode, Claude Code and generic MCP clients are in `configs/` inside the archive, and a browser overlay widget is in `overlay/`.

---

## Beta

Free during beta.

---

## This repository

This repository contains **no source code**. It is only the download page for the installer and its release notes.

- The shell source lives in a **private repository** and is not published here.
- The dashboard data and logic live on the **Windows box** and are served through the live Tailscale funnel hostname.
- This repo holds only releases and this README.
