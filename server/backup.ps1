<#
.SYNOPSIS
    Creates a timestamped, binary-safe backup of the Dolibarr MariaDB database and documents volume in server/backups/.
#>
$ErrorActionPreference = "Stop"
$ServerDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackupDir = Join-Path $ServerDir "backups"
New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null

$envPath = Join-Path $ServerDir ".env"
if (-not (Test-Path $envPath)) {
    Write-Host "[ERROR] server/.env not found. Start the server at least once first." -ForegroundColor Red
    exit 1
}

$envMap = @{}
Get-Content $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#=\s]+)\s*=\s*(.*)\s*$') {
        $envMap[$matches[1]] = $matches[2].Trim()
    }
}

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$sqlFile = Join-Path $BackupDir "dolibarr-db-$stamp.sql"
$docsFile = Join-Path $BackupDir "dolibarr-documents-$stamp.tar.gz"

Write-Host "Backing up MariaDB database to $sqlFile..." -ForegroundColor Cyan
docker exec -e "MYSQL_PWD=$($envMap['MYSQL_PASSWORD'])" dolibarr-mariadb sh -c "mariadb-dump -u '$($envMap['MYSQL_USER'])' '$($envMap['MYSQL_DATABASE'])' > /tmp/dolibarr-backup.sql"
docker cp dolibarr-mariadb:/tmp/dolibarr-backup.sql $sqlFile
docker exec dolibarr-mariadb rm -f /tmp/dolibarr-backup.sql

Write-Host "Backing up Dolibarr documents to $docsFile..." -ForegroundColor Cyan
docker exec dolibarr-web tar -czf /tmp/dolibarr-documents.tar.gz -C /var/www documents
docker cp dolibarr-web:/tmp/dolibarr-documents.tar.gz $docsFile
docker exec dolibarr-web rm -f /tmp/dolibarr-documents.tar.gz

Write-Host "Backup complete!" -ForegroundColor Green
Write-Host "  DB:   $sqlFile"
Write-Host "  Docs: $docsFile"
