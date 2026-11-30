#!/bin/bash
set -euo pipefail

echo "[BIOLUCE-UI] Configuring local custom modules & Bioluce Modern UI..."

CONF_FILE="/var/www/html/conf/conf.php"
if [[ -f "${CONF_FILE}" ]]; then
    chmod 644 "${CONF_FILE}" 2>/dev/null || true
    if ! grep -q "dolibarr_main_url_root_alt" "${CONF_FILE}"; then
        cat >> "${CONF_FILE}" << 'EOF'

// BIOLUCE_CUSTOM_MODULES: Enable /custom directory for Bioluce Modern UI
$dolibarr_main_url_root_alt = '/custom';
$dolibarr_main_document_root_alt = '/var/www/html/custom';
EOF
    fi
    chown www-data:www-data "${CONF_FILE}" 2>/dev/null || true
    chmod 444 "${CONF_FILE}" 2>/dev/null || true
fi

# Activate Bioluce Modern UI module constants in MariaDB (works on existing DB or waits on first-time init)
activate_bioluce_ui() {
    php -r '
        $host = getenv("DOLI_DB_HOST") ?: "mariadb";
        $port = (int)(getenv("DOLI_DB_HOST_PORT") ?: 3306);
        $user = getenv("DOLI_DB_USER") ?: "dolidbuser";
        $pass = getenv("DOLI_DB_PASSWORD") ?: "";
        $name = getenv("DOLI_DB_NAME") ?: "dolidb";

        for ($attempt = 0; $attempt < 60; $attempt++) {
            $mysqli = @new mysqli($host, $user, $pass, $name, $port);
            if ($mysqli && !$mysqli->connect_errno) {
                $res = @$mysqli->query("SHOW TABLES LIKE \"llx_const\"");
                if ($res && $res->num_rows > 0) {
                    $constants = array(
                        "MAIN_MODULE_BIOLUCEUI" => "1",
                        "MAIN_MODULE_BIOLUCEUI_CSS" => "[\"/bioluceui/css/bioluceui.css\"]",
                        "MAIN_MODULE_BIOLUCEUI_JS" => "[\"/bioluceui/js/bioluceui.js\"]",
                        "THEME_ELDY_TOPMENU_BACK1" => "29,41,66",
                        "THEME_ELDY_VERMENU_BACK1" => "15,23,42",
                        "THEME_ELDY_ENABLE_PERSONALIZED" => "1",
                        "MAIN_IHM_PARAMS_REV" => (string)time()
                    );
                    $stmt = $mysqli->prepare("INSERT INTO llx_const (name, entity, value, type, visible, note) VALUES (?, 0, ?, \"chaine\", 0, \"Auto-configured by Bioluce Modern UI\") ON DUPLICATE KEY UPDATE value = VALUES(value)");
                    if ($stmt) {
                        foreach ($constants as $k => $v) {
                            $stmt->bind_param("ss", $k, $v);
                            $stmt->execute();
                        }
                        $stmt->close();
                    }
                    $mysqli->close();
                    echo "[BIOLUCE-UI] Bioluce Modern UI activated in database.\n";
                    exit(0);
                }
                $mysqli->close();
            }
            sleep(2);
        }
        echo "[BIOLUCE-UI] Database initialization still pending; activate Bioluce Modern UI from Setup -> Modules if needed.\n";
    '
}

# Run asynchronously so first-boot DB migration is never blocked
activate_bioluce_ui &
