# Dolibarr ERP/CRM Local Internet Server

> **CRITICAL GIT WARNING — DO NOT MERGE THIS BRANCH INTO `main`**
>
> This `server/` directory lives on the dedicated branch **`dolibarr-local-server`**.
> It is intended strictly for hosting Dolibarr ERP/CRM on this PC and **must never be merged into `main` or `dev-branch`**.
> Runtime secrets (`server/.env`) and backups (`server/backups/`) are excluded via `server/.gitignore`.

## Architecture

Your PC runs three isolated Docker containers serving **directly from the local Dolibarr files in this folder** (not downloaded from GitHub at runtime):

1. **`dolibarr-mariadb`** (`mariadb:11`) — Internal-only database (no exposed host ports) with persistent Docker volume `dolibarr_mariadb_data`.
2. **`dolibarr-web`** (`dolibarr/dolibarr:24.0.3` PHP/Apache runtime mounting local **`./dolibarr/htdocs`** and **`./custom`**) — Bound locally to `127.0.0.1:8080`, with persistent volume `dolibarr_documents`, reverse-proxy HTTPS header support (`config/10-reverse-proxy.sh`), and automatic activation of the **Bioluce Modern UI** (`config/20-bioluce-ui.sh`).
3. **`dolibarr-cloudflared`** (`cloudflare/cloudflared:latest`) — Outbound encrypted **Cloudflare Tunnel** that gives your PC a live `https://<random>.trycloudflare.com` URL reachable from any other network (phone, remote laptop, office) with **zero router port forwarding** and **no exposed home IP**.

---

## Modernized Bioluce Dolibarr UI (`server/custom/bioluceui/`)

The server automatically loads and activates the custom **`BioluceUI`** module (`server/custom/bioluceui/`):
- **Discord-Style Movable Module Workspace:** Every Dolibarr module renders as a draggable UI component in the left dock. Drag modules up/down to reorder them, drag modules between collapsible groups (*Pinned*, *Operations*, *Sales & Finance*, *Workspace & Tools*), create your own groups (`+ New Group`), pin favorites, or toggle **Compact Icon Rail** mode.
- **Draggable Dashboard Widgets:** Rearrange Dolibarr Home dashboard boxes via drag-and-drop.
- **Per-User Persistence:** Your custom module layout saves instantly to `localStorage` and syncs to MariaDB (`llx_user_param`) via `custom/bioluceui/ajax/layout.php`.
- **Modern Styling & Icons:** Rounded corners across cards, tables, buttons, tabs, inputs, and status badges; crisp inline SVG icons for every module; `Ctrl+K` Quick Jump switcher; and responsive mobile/tablet slide-out drawer.
- **Instant Local Preview:** Open `server/custom/bioluceui/preview.html` in any browser to test the drag-and-drop UI immediately even when Docker is stopped.

---

## One-Time Prerequisites (Windows 11 + AMD Ryzen)

Because hardware virtualization (`SVM Mode`) is currently disabled in BIOS and WSL2 / Docker Desktop are not yet installed:

### Step 1: Enable Hardware Virtualization (`SVM Mode`) in BIOS
1. Restart your PC and press **DEL** or **F2** repeatedly to enter UEFI/BIOS.
2. Enter **Advanced Mode** (usually `F7`).
3. Navigate to **Advanced -> CPU Configuration** (or **Overclocking -> CPU Features**).
4. Set **SVM Mode** to **Enabled**.
5. Save & Exit (`F10`) and boot back into Windows.

### Step 2: Quick Setup Executable (Recommended)
Double-click **`server\BioluceServerSetup.exe`** (or run it from PowerShell):
```powershell
.\server\BioluceServerSetup.exe
```
The standalone Windows executable automatically:
- Checks CPU hardware virtualization (`AMD SVM` / `Intel VT-x`)
- Requests Administrator (UAC) elevation when needed
- Installs/enables **WSL2** and **Docker Desktop** (via `winget` with an official installer download fallback)
- Checks/installs **Git**
- Auto-generates `server/.env` with cryptographically strong random secrets if missing
- Launches Docker Desktop and pre-pulls `mariadb:11`, `dolibarr/dolibarr:24.0.3`, and `cloudflare/cloudflared:latest`
- Writes a timestamped setup log to `server/logs/`

Useful flags:
- `.\server\BioluceServerSetup.exe --check` — Verify all server prerequisites without modifying the system
- `.\server\BioluceServerSetup.exe --with-web` — Also install Node.js LTS and website `npm` dependencies
- `.\server\BioluceServerSetup.exe --start` — Start Dolibarr automatically once setup completes
- `.\server\BioluceServerSetup.exe --help` — Show all CLI options

To rebuild the executable after editing `server/installer/Program.cs`, run:
```powershell
powershell -ExecutionPolicy Bypass -File .\server\installer\build-installer.ps1
```

*(Alternatively, you can still run `.\server\setup-prerequisites.ps1` directly.)*

---

## Starting, Controlling & Backing Up Dolibarr

### Desktop Control App (Recommended — `server\BioluceServer.exe`)
Once prerequisites (WSL2 & Docker Desktop) are installed, any user can double-click **`server\BioluceServer.exe`** for a modern desktop interface that:
- **Starts / stops / restarts** the Dolibarr ERP + MariaDB + **Cloudflare Tunnel** stack (supports both instant **Quick Tunnel** `*.trycloudflare.com` and **Named Tunnel** custom domains)
- Displays live container health (`MariaDB`, `Dolibarr ERP`, `Cloudflare Tunnel`) and clickable/copyable **Cloudflare Public HTTPS** & **Local** URLs
- **Exports the Dolibarr MariaDB database to Excel-ready UTF-8 CSV** — either as a **Single Combined `.csv` file** or as **Per-Table `.csv` files** with a `_backup_summary.csv` index (also supports CLI mode: `.\server\BioluceServer.exe --export-csv path\to\backup.csv`)

To rebuild `BioluceServer.exe` after editing `server/launcher/`, run:
```powershell
powershell -ExecutionPolicy Bypass -File .\server\launcher\build-launcher.ps1
```

### Command-Line Scripts (Alternative)

#### Start the Server (Local + Internet HTTPS URL)
```powershell
.\server\start-server.ps1
```
On first run, Dolibarr initializes its MariaDB tables (~1–2 minutes). The script outputs:
- **Local URL:** `http://localhost:8080`
- **Public HTTPS URL:** `https://<random>.trycloudflare.com` (works from any other network!)
- **Admin login:** `admin` (strong auto-generated password is stored in `server/.env`)

#### Check the Live Public URL Anytime
```powershell
.\server\get-public-url.ps1
```

#### Stop the Server (Data Preserved)
```powershell
.\server\stop-server.ps1
```

#### Backup Database & Documents (SQL + tar.gz)
```powershell
.\server\backup.ps1
```

### Local Dolibarr Source Copy (`server/dolibarr/`)
`server/docker-compose.yml` mounts **`./dolibarr/htdocs`** and **`./custom`** directly into the container by default, so Dolibarr always runs from your local files in this repository. (`server/dolibarr/` is gitignored via `server/.gitignore` so upstream files and `conf/conf.php` secrets are never committed, while your custom Bioluce UI lives cleanly in tracked `server/custom/bioluceui/`.)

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
