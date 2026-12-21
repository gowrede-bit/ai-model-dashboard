# Release notes — ModelPulse 1.0.0 (beta)

## What's new

First public release of the ModelPulse desktop shell for Windows, macOS, and Linux.

## What's in the release

- **Windows x64**: `ModelPulse-Setup-1.0.0-x64.exe` (installer), `ModelPulse-1.0.0-x64-portable.exe` (portable)
- **Windows ARM64**: `ModelPulse-Setup-1.0.0-arm64.exe` (installer), `ModelPulse-1.0.0-arm64-portable.exe` (portable)
- **macOS Apple Silicon**: `ModelPulse-1.0.0-mac-arm64.dmg`
- **macOS Intel**: `ModelPulse-1.0.0-mac-x64.dmg`
- **Linux x64**: `ModelPulse-1.0.0-linux-amd64.deb`, `ModelPulse-1.0.0-linux-x86_64.AppImage`
- **Linux ARM64**: `ModelPulse-1.0.0-linux-arm64.deb`, `ModelPulse-1.0.0-linux-arm64.AppImage`

## Known limitations

- Builds are unsigned during beta — first launch shows a system warning on every OS
- No code signing yet; SmartScreen (Windows) and Gatekeeper (macOS) will prompt

## How the app works

The shell loads `https://sapthagiri.tail8fb3df.ts.net/` — the live ModelPulse dashboard served from the Windows box. Press F5 or Ctrl+R to reload. Sign-in and Razorpay work inside the window for trusted hosts; other links open your system browser.

## Feedback

This is a free beta. Report issues through the repository.
