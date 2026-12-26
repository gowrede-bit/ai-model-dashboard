# Changelog

## [extension-1.0.0] — 2026-12-26

### ModelPulse Live Metrics Extension

An MCP stdio server (plus editor config templates and a browser overlay) that reads live ModelPulse metrics from the public API and exposes them to AI coding tools: OpenCode, Claude Code, Cursor, Windsurf and any MCP-compatible client.

- Tools: `get_model_metrics`, `get_provider_metrics`, `list_models_with_metrics`, `compare_models_live`, `estimate_session_cost`, `get_provider_overview`
- Requires Node.js 20+; single self-contained `mcp-metrics.mjs`, no npm install
- Downloads: `modelpulse-extension-1.0.0.zip`, `modelpulse-extension-1.0.0.tar.gz`, `INSTALL.md`, `SHA256SUMS.txt`
- Release: [extension-v1.0.0](../../releases/tag/extension-v1.0.0)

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
