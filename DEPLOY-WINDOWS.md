# ModelPulse AI - Windows Deployment Guide

Deploy `aimodeldashboard.com` on a 24/7 Windows PC with Cloudflare Tunnel (no router access needed).

## Prerequisites

- Windows 10/11 PC, kept on 24/7 (sleep disabled)
- Public IPv4 address: `152.57.180.217`
- Domain: `aimodeldashboard.com` (bought at BigRock)
- Cloudflare account (free)

---

## Phase 1: Install Prerequisites

### 1. Node.js 24
Download from [nodejs.org](https://nodejs.org), install the LTS v24 MSI.
Verify:
```cmd
node -v
npm -v
```

### 2. Clone or Copy the Repository
Copy the `ai model plus dashboard` folder to your PC, e.g.:
```
C:\modelpulse\
```

---

## Phase 2: Configure Environment

Edit `server/cloud/.env` (or create `.env` at repo root) with:

```ini
SITE_ORIGIN=https://aimodeldashboard.com
SITE_NOINDEX=false

# SMTP (for sign-in codes) - use your Gmail app password or Resend
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com

# OAuth (optional - needed for GitHub/Google/Microsoft sign-in)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
MICROSOFT_CLIENT_ID=...
MICROSOFT_CLIENT_SECRET=...

# Razorpay (required for paid subscriptions)
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...
```

---

## Phase 3: Build & Test Locally

```cmd
cd /d "C:\modelpulse"
npm install
SITE_ORIGIN=https://aimodeldashboard.com SITE_NOINDEX=true npm run build
SITE_ORIGIN=https://aimodeldashboard.com node server/index.mjs
```

Open `http://127.0.0.1:4173/` in your browser. Verify the site loads.

Then test from outside your home network:
- Ask a friend on mobile data to visit `http://152.57.180.217/`
- If it **times out**, your ISP/router blocks port 80 → use Cloudflare Tunnel (Phase 4)
- If it **loads**, proceed to port forwarding (Phase 4 alternative)

---

## Phase 4: Choose Your Connection Method

### Option A: Cloudflare Tunnel (Recommended - No Router Access Needed)

Works even if your ISP blocks ports 80/443.

**1. Create Cloudflare Account**
- Go to [dash.cloudflare.com](https://dash.cloudflare.com), sign up (free)
- Add `aimodeldashboard.com`, choose Free plan
- Note the two nameservers Cloudflare gives you

**2. Point BigRock DNS to Cloudflare**
- Log into BigRock → Domain Management → `aimodeldashboard.com`
- Name Servers → Custom → enter the two Cloudflare nameservers
- Wait 30 min–2 hours for propagation

**3. Install cloudflared**
- Download from [github.com/cloudflare/cloudflared/releases](https://github.com/cloudflare/cloudflared/releases)
- Save as `C:\cloudflared\cloudflared.exe`

**4. Create Tunnel**
```cmd
cd C:\cloudflared
cloudflared.exe tunnel login
cloudflared.exe tunnel create modelpulse
cloudflared.exe tunnel route dns modelpulse aimodeldashboard.com
```

**5. Create Config File** (`C:\cloudflared\config.yml`):
```yaml
tunnel: <your-tunnel-id>
credentials-file: C:\cloudflored\<tunnel-id>.json
ingress:
  - hostname: aimodeldashboard.com
    service: http://localhost:4173
  - service: http_status:404
```

**6. Install & Start Tunnel Service**
```cmd
cloudflared.exe service install
cloudflared.exe service start
```

Your site is now live at `https://aimodeldashboard.com`.

---

### Option B: Router Port Forwarding (Only If Port 80/443 Works)

If your friend on mobile data can reach `http://152.57.180.217/`:

**1. Router Port Forwarding**
Log into your router (`http://192.168.31.1`) → Port Forwarding:
| External Port | Internal IP | Internal Port | Protocol |
|---------------|-------------|---------------|----------|
| 80 | 192.168.31.185 | 80 | TCP |
| 443 | 192.168.31.185 | 443 | TCP |

**2. Windows Firewall**
```
netsh advfirewall firewall add rule name="ModelPulse HTTP" dir=in action=allow protocol=TCP localport=80
netsh advfirewall firewall add rule name="ModelPulse HTTPS" dir=in action=allow protocol=TCP localport=443
```

**3. Install Caddy for HTTPS**
Download Caddy for Windows, create `Caddyfile`:
```
aimodeldashboard.com {
    reverse_proxy localhost:4173
}
```
Run Caddy as a service.

---

## Phase 5: Start the Server

```cmd
cd /d "C:\modelpulse"
set SITE_ORIGIN=https://aimodeldashboard.com
set SITE_NOINDEX=false
node server/index.mjs
```

Keep this terminal window open, or set up auto-start (Phase 7).

Test: Open `https://aimodeldashboard.com` from your phone on mobile data.

---

## Phase 6: Windows Task Scheduler (6-Hourly Probe + Alert Digest)

The status probe runs every 6 hours automatically via the server's internal cron. However, if you want a separate scheduled task for the alert digest:

1. Open **Task Scheduler**
2. **Create Basic Task** → Name: `ModelPulse Alert Digest`
3. **Trigger:** Daily → Repeat every: 6 hours
4. **Action:** Start a program
   - Program: `node`
   - Arguments: `scripts/send-alert-digest.mjs`
   - Start in: `C:\modelpulse`
5. **Finish**

Test:
```cmd
node scripts/send-alert-digest.mjs --dry-run
```

---

## Phase 7: Auto-Start on Boot

**Option A: Task Scheduler**
- Create Task → Trigger: At startup
- Action: Start `node.exe` with arguments `server/index.mjs`, Start in: `C:\modelpulse`
- Check "Run whether user is logged on or not"

**Option B: NSSM (Non-Sucking Service Manager)**
Download NSSM, then:
```cmd
nssm install ModelPulse "C:\Program Files\nodejs\node.exe" "server/index.mjs"
nssm set ModelPulse Start "C:\modelpulse"
nssm start ModelPulse
```

---

## Phase 7: Verify Everything

| Test | Command / Action | Expected |
|------|------------------|----------|
| Site loads | `https://aimodeldashboard.com` | Homepage loads with HTTPS |
| Status page | `https://aimodeldashboard.com/status` | Provider bars visible |
| Price index | `https://aimodeldashboard.com/price-index` | Median price table |
| Audit | `https://aimodeldashboard.com/audit` | 13 findings |
| 404 | `https://aimodeldashboard.com/does-not-exist` | Real 404 page |
| Digest dry-run | `node scripts/send-alert-digest.mjs --dry-run` | No errors |
| Origin gate | `npm run verify:deploy-origin` | Passes |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Port 4173 in use | `fuser -k 4173/tcp` or restart PC |
| Site times out externally | Port 80/443 blocked by ISP → use Cloudflare Tunnel |
| Certificate error | Caddy auto-renews; Cloudflare Tunnel handles it |
| Emails not sent | Check SMTP credentials; check `server/data/outbox.log` |
| Digests not sending | Run `node scripts/send-alert-digest.mjs --dry-run` first |

---

## Files Created

| File | Purpose |
|------|---------|
| `deploy.bat` | Windows batch deploy script |
| `deploy.ps1` | PowerShell deploy script |
| `Caddyfile` | Caddy reverse proxy config |
| `cloudflare-tunnel-config.yml` | Cloudflare Tunnel config |
| `DEPLOY-WINDOWS.md` | This guide |
