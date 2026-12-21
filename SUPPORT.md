# Support

ModelPulse desktop is a **free beta**. There is no paid support plan.

## Common issues

| Problem | Fix |
|---|---|
| "Windows protected your PC" | More info → Run anyway |
| macOS says app is damaged or blocked | Right-click → Open → Open again; or `xattr -dr com.apple.quarantine /Applications/ModelPulse.app` |
| AppImage won't run | `chmod +x ModelPulse-*.AppImage && ./ModelPulse-*.AppImage`; try `--no-sandbox` if user namespaces are restricted |
| Window won't load the site | You need Tailscale access to `sapthagiri.tail8fb3df.ts.net` |
| Data looks stale | Press **F5** or **Ctrl+R** to reload from the server |

## Getting help

Open an issue in this repository. Include:

- Your operating system and version
- Which file you downloaded (installer or portable, x64 or ARM64)
- What happens when you launch the app
- Any error message text

## What is not supported

- Code-signing or notarization (beta builds are unsigned)
- Running without Tailscale access to the dashboard origin
- Source code — it is private
