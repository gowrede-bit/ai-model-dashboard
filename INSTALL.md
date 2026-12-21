# Installing ModelPulse desktop

## Windows

1. Go to **[Releases](../../releases/latest)**
2. Download `ModelPulse-Setup-1.0.0-x64.exe` (or `-arm64.exe` on ARM64)
3. Run the installer — it installs for your user and adds a desktop shortcut
4. First launch: if Windows says "Windows protected your PC", click **More info → Run anyway**

Or download the portable `.exe` and run it without installing.

## macOS

1. Go to **[Releases](../../releases/latest)**
2. Download `ModelPulse-1.0.0-mac-arm64.dmg` (Apple Silicon) or `ModelPulse-1.0.0-mac-x64.dmg` (Intel)
3. Open the DMG and drag ModelPulse to Applications
4. First launch: right-click ModelPulse in Applications → **Open** → **Open** again

## Linux

### AppImage

1. Download `ModelPulse-1.0.0-linux-x86_64.AppImage` (x64) or `-arm64.AppImage` (ARM64)
2. `chmod +x ModelPulse-1.0.0-linux-*.AppImage`
3. `./ModelPulse-1.0.0-linux-*.AppImage`
4. If user namespaces are restricted: `./ModelPulse-1.0.0-linux-*.AppImage --no-sandbox`

### deb

1. Download `ModelPulse-1.0.0-linux-amd64.deb` (x64) or `-arm64.deb` (ARM64)
2. `sudo apt install ./ModelPulse-1.0.0-linux-*.deb`

## Requirements

- Network access to `https://sapthagiri.tail8fb3df.ts.net/` (the live dashboard)
- Tailscale configured if the dashboard is behind the funnel

## Beta

Free during beta. Builds are unsigned — see each platform's first-launch notes above.
