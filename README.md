# Bioluce Tech Incorporated — Monorepo

This repository is organized into two top-level folders:

```
biolucetechincoporatedWebsite/
├── server/     # Local Dolibarr ERP/CRM server (local Dolibarr files + Bioluce Modern UI + installer)
└── website/    # Bioluce public Next.js website & interactive 3D Product Showroom
```

## Quick Start

### 1. Public Website (`website/`)
```powershell
cd website
npm install
npm run dev
```
Open **http://localhost:3000** (includes the interactive 3D Showroom at `/showroom`).

### 2. Local Dolibarr ERP/CRM Server (`server/`)
1. Run **`server\BioluceServerSetup.exe`** (or `.\server\BioluceServerSetup.exe --check`) to verify/install Docker Desktop & WSL2.
2. Start the server running directly from your local `server/dolibarr/` files with the modernized **Bioluce UI**:
   ```powershell
   .\server\start-server.ps1
   ```
3. Open **http://localhost:8080** (or the generated Cloudflare HTTPS URL).

See [server/README.md](server/README.md) for full server configuration, backups, and UI customization details.
