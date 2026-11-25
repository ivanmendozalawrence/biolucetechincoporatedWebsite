# Dolibarr ERP/CRM Local Internet Server

> **CRITICAL GIT WARNING — DO NOT MERGE THIS BRANCH INTO `main`**
>
> This `server/` directory lives on the dedicated branch **`dolibarr-local-server`**.
> It is intended strictly for hosting Dolibarr ERP/CRM on this PC and **must never be merged into `main` or `dev-branch`**.
> Runtime secrets (`server/.env`) and backups (`server/backups/`) are excluded via `server/.gitignore`.

## Architecture

Your PC runs three isolated Docker containers:

1. **`dolibarr-mariadb`** (`mariadb:11`) — Internal-only database (no exposed host ports) with persistent Docker volume `dolibarr_mariadb_data`.
2. **`dolibarr-web`** (`dolibarr/dolibarr:24.0.3`, built from [`Dolibarr/dolibarr`](https://github.com/Dolibarr/dolibarr/)) — Bound locally to `127.0.0.1:8080`, with persistent volumes `dolibarr_documents` & `dolibarr_custom` and automatic reverse-proxy HTTPS header support (`config/10-reverse-proxy.sh`).
3. **`dolibarr-cloudflared`** (`cloudflare/cloudflared:latest`) — Outbound encrypted **Cloudflare Tunnel** that gives your PC a live `https://<random>.trycloudflare.com` URL reachable from any other network (phone, remote laptop, office) with **zero router port forwarding** and **no exposed home IP**.

---

## One-Time Prerequisites (Windows 11 + AMD Ryzen)

Because hardware virtualization (`SVM Mode`) is currently disabled in BIOS and WSL2 / Docker Desktop are not yet installed:

### Step 1: Enable Hardware Virtualization (`SVM Mode`) in BIOS
1. Restart your PC and press **DEL** or **F2** repeatedly to enter UEFI/BIOS.
2. Enter **Advanced Mode** (usually `F7`).
3. Navigate to **Advanced -> CPU Configuration** (or **Overclocking -> CPU Features**).
4. Set **SVM Mode** to **Enabled**.
5. Save & Exit (`F10`) and boot back into Windows.

### Step 2: Install WSL2 and Docker Desktop
Open PowerShell in the repository root and run:
```powershell
.\server\setup-prerequisites.ps1
```
- Approve the Windows UAC Administrator prompt.
- Reboot Windows when prompted.
- Open **Docker Desktop** once and wait until the bottom-left indicator shows **Engine running**.

---

## Starting & Accessing Dolibarr

### Start the Server (Local + Internet HTTPS URL)
```powershell
.\server\start-server.ps1
```
On first run, Dolibarr initializes its MariaDB tables (~1–2 minutes). The script outputs:
- **Local URL:** `http://localhost:8080`
- **Public HTTPS URL:** `https://<random>.trycloudflare.com` (works from any other network!)
- **Admin login:** `admin` (strong auto-generated password is stored in `server/.env`)

### Check the Live Public URL Anytime
```powershell
.\server\get-public-url.ps1
```

### Stop the Server (Data Preserved)
```powershell
.\server\stop-server.ps1
```

### Backup Database & Documents
```powershell
.\server\backup.ps1
```

---

## Upgrading to a Permanent Custom Domain (Optional)

Cloudflare Quick Tunnels (`*.trycloudflare.com`) generate a new random URL each time the tunnel restarts. When you are ready for a permanent URL like `https://erp.yourdomain.com` (still free and with no router port forwarding):

1. Create a free Cloudflare account and add your domain.
2. Go to **Cloudflare Zero Trust -> Networks -> Tunnels -> Create a tunnel -> Cloudflared**.
3. Copy the tunnel token into `CLOUDFLARE_TUNNEL_TOKEN=` in `server/.env`.
4. Add a Public Hostname in Cloudflare pointing `erp.yourdomain.com` to `http://dolibarr:80`.
5. Update `DOLI_URL_ROOT=https://erp.yourdomain.com` in `server/.env`.
6. Start with:
   ```powershell
   .\server\start-server.ps1 -NamedTunnel
   ```

---

## Security Recommendations (Online Server)

- **Keep PC awake:** In Windows **Settings -> System -> Power & battery**, set Screen & Sleep so the PC does not sleep while acting as a server.
- **Change/rotate passwords:** Strong random credentials are generated in `server/.env`. Keep `.env` private.
- **Enable 2FA / Cloudflare Access (recommended):** When using a Named Tunnel, you can put **Cloudflare Zero Trust Access** (email OTP / Google SSO) in front of your Dolibarr login page for an extra layer of protection before anyone can even reach Dolibarr.
- **Regular backups:** Run `.\server\backup.ps1` regularly and copy `server/backups/` to an external drive or cloud storage.
