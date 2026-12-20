#!/bin/bash
set -euo pipefail

echo "[PERF] Configuring PHP OPcache, realpath cache, gzip compression, and static asset caching..."

# 1. PHP OPcache & realpath cache tuning (dramatically speeds up bind-mounted Windows htdocs)
cat > /usr/local/etc/php/conf.d/99-bioluce-perf.ini << 'EOF'
; Bioluce ERP Performance Tuning for Dolibarr 24.0.3
opcache.enable=1
opcache.memory_consumption=256
opcache.interned_strings_buffer=32
opcache.max_accelerated_files=32531
opcache.validate_timestamps=1
opcache.revalidate_freq=60
opcache.fast_shutdown=1
opcache.save_comments=1
realpath_cache_size=16M
realpath_cache_ttl=600
EOF

# 2. Apache gzip compression, KeepAlive, and browser caching for static vendor assets
cat > /etc/apache2/conf-available/bioluce-performance.conf << 'EOF'
KeepAlive On
MaxKeepAliveRequests 200
KeepAliveTimeout 15

<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/x-javascript application/json application/xml image/svg+xml font/woff font/woff2
</IfModule>

<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/png "access plus 30 days"
    ExpiresByType image/jpeg "access plus 30 days"
    ExpiresByType image/gif "access plus 30 days"
    ExpiresByType image/webp "access plus 30 days"
    ExpiresByType image/svg+xml "access plus 30 days"
    ExpiresByType image/x-icon "access plus 30 days"
    ExpiresByType font/woff "access plus 30 days"
    ExpiresByType font/woff2 "access plus 30 days"
    ExpiresByType application/font-woff "access plus 30 days"
    ExpiresByType application/font-woff2 "access plus 30 days"
    ExpiresByType text/css "access plus 7 days"
    ExpiresByType text/javascript "access plus 7 days"
    ExpiresByType application/javascript "access plus 7 days"
</IfModule>

<IfModule mod_headers.c>
    # Cache static Dolibarr core libraries & icons aggressively in the browser
    <LocationMatch "^/(includes|theme)/.*\.(js|css|woff2?|ttf|eot|svg|png|jpe?g|gif|ico|webp)$">
        Header set Cache-Control "public, max-age=2592000"
    </LocationMatch>
</IfModule>
EOF

a2enmod deflate expires headers >/dev/null 2>&1 || true
a2enconf bioluce-performance >/dev/null 2>&1 || true

echo "[PERF] Server performance tuning complete."
