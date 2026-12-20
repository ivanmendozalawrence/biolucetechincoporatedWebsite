#!/bin/bash
set -euo pipefail

echo "[PROXY] Configuring Apache for Cloudflare Tunnel reverse-proxy HTTPS headers..."

cat > /etc/apache2/conf-available/cloudflare-proxy.conf << 'EOF'
# Detect HTTPS terminated at Cloudflare Tunnel
SetEnvIfNoCase X-Forwarded-Proto "https" HTTPS=on

# Security headers
<IfModule mod_headers.c>
    Header always set X-Content-Type-Options "nosniff"
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
EOF

a2enmod setenvif headers >/dev/null 2>&1 || true
a2enconf cloudflare-proxy >/dev/null 2>&1 || true

# Allow conf.php to dynamically adapt $dolibarr_main_url_root to the active
# Cloudflare Tunnel hostname (trycloudflare.com or custom domain) while keeping
# a safe fallback for localhost and CLI/cron jobs.
CONF_FILE="/var/www/html/conf/conf.php"
if [[ -f "${CONF_FILE}" ]] && ! grep -q "DYNAMIC_PROXY_URL_ROOT" "${CONF_FILE}"; then
    echo "[PROXY] Enabling dynamic reverse-proxy URL root in conf.php..."
    chmod 644 "${CONF_FILE}" 2>/dev/null || true
    cat >> "${CONF_FILE}" << 'EOF'

// DYNAMIC_PROXY_URL_ROOT: Support both localhost and Cloudflare Tunnel HTTPS hostnames
if (!empty($_SERVER['HTTP_HOST']) && preg_match('/^[a-zA-Z0-9.\-:]+$/', $_SERVER['HTTP_HOST'])) {
    $_doli_scheme = (!empty($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower($_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https')
        || (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        ? 'https'
        : 'http';
    $dolibarr_main_url_root = $_doli_scheme . '://' . $_SERVER['HTTP_HOST'];
    unset($_doli_scheme);
}
EOF
    chown www-data:www-data "${CONF_FILE}" 2>/dev/null || true
    chmod 444 "${CONF_FILE}" 2>/dev/null || true
fi

echo "[PROXY] Reverse-proxy setup complete."
