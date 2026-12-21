# ModelPulse — desktop app

A thin desktop window for **ModelPulse** (AI Model Pulse), the AI model pricing dashboard.

The app contains no product code, no data and no keys. It opens the live dashboard in its
own window; everything you see is served by the live site, so the app shows changes the
moment the site does — there is nothing to update and nothing to edit on your machine.

## Download

Open **[Releases](../../releases/latest)** and pick the file for your system:

| System | File |
|---|---|
| **Windows** 10/11 — x64 | `ModelPulse-Setup-1.0.0-x64.exe` (installer) · `ModelPulse-1.0.0-x64-portable.exe` (portable) |
| **Windows** 11 — ARM64 | `ModelPulse-Setup-1.0.0-arm64.exe` (installer) · `ModelPulse-1.0.0-arm64-portable.exe` (portable) |
| **macOS** — Apple Silicon | `ModelPulse-1.0.0-mac-arm64.dmg` |
| **macOS** — Intel | `ModelPulse-1.0.0-mac-x64.dmg` |
| **Linux** — x64 | `ModelPulse-1.0.0-linux-x86_64.AppImage` · `ModelPulse-1.0.0-linux-amd64.deb` |
| **Linux** — ARM64 | `ModelPulse-1.0.0-linux-arm64.AppImage` · `ModelPulse-1.0.0-linux-arm64.deb` |

The installer installs for your user and adds a desktop shortcut; the portable build is a
single file you run without installing anything.

### First launch notes

The beta build is **not code-signed**, so each system shows its standard warning the first
time:

- **Windows** — if you see *"Windows protected your PC"*: click **More info → Run anyway**.
- **macOS** — the first launch is blocked by Gatekeeper. Open **Applications**, right-click
  **ModelPulse**, choose **Open**, then **Open** again. If macOS says the app is damaged:
  `xattr -dr com.apple.quarantine /Applications/ModelPulse.app`
- **Linux (AppImage)** — make it executable and run it:
  `chmod +x ModelPulse-1.0.0-linux-x86_64.AppImage && ./ModelPulse-1.0.0-linux-x86_64.AppImage`
  If your distribution restricts user namespaces, run it with `--no-sandbox`.
- **Linux (deb)** — `sudo apt install ./ModelPulse-1.0.0-linux-amd64.deb`

## Beta

Free during beta.

## This repository

This repository contains **no source code**. It is only the download page for the
installer and its release notes. The shell source lives in a private repository and is not
published here.
