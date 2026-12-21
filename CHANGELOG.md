# Changelog

## [1.0.0] — 2026-12-21

### First public beta release

A thin desktop shell that opens the live ModelPulse dashboard in its own window. The shell contains no product code, no data, and no keys — everything is served live by the dashboard on the Windows box.

### Packaging

| Platform | Files |
|---|---|
| Windows 10/11 x64 | Installer · Portable |
| Windows 11 ARM64 | Installer · Portable |
| macOS Apple Silicon | DMG |
| macOS Intel | DMG |
| Linux x64 | deb · AppImage |
| Linux ARM64 | deb · AppImage |

### First launch

All builds are unsigned (beta). Each system shows its standard first-launch warning:

- **Windows** — "Windows protected your PC" → More info → Run anyway
- **macOS** — right-click ModelPulse → Open → Open again
- **Linux AppImage** — `chmod +x` then run; `--no-sandbox` if user namespaces are restricted
- **Linux deb** — `sudo apt install ./ModelPulse-*.deb`

### What changed on the server shows up here

Because the shell loads the live dashboard, any change on the Windows box (new data, new UI, paywall flag) appears on your next app launch or F5 / Ctrl+R reload.
