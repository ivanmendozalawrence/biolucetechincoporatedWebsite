<?php
/**
 * Bioluce Modern UI — Sync Official Philippine PSGC Regions & Provinces
 * Fetches from https://psgc.cloud/api and seeds Dolibarr's native
 * llx_c_regions and llx_c_departements tables for Philippines (PH).
 * Idempotent: safe to run repeatedly.
 */

if (PHP_SAPI !== 'cli') {
	http_response_code(403);
	exit("CLI only\n");
}

$host = getenv('DOLI_DB_HOST') ?: 'mariadb';
$port = (int) (getenv('DOLI_DB_HOST_PORT') ?: 3306);
$user = getenv('DOLI_DB_USER') ?: 'dolidbuser';
$pass = getenv('DOLI_DB_PASSWORD') ?: '';
$name = getenv('DOLI_DB_NAME') ?: 'dolidb';

$mysqli = @new mysqli($host, $user, $pass, $name, $port);
if (!$mysqli || $mysqli->connect_errno) {
	fwrite(STDERR, "[PSGC] DB connection failed: " . ($mysqli ? $mysqli->connect_error : 'unknown') . "\n");
	exit(1);
}
$mysqli->set_charset('utf8mb4');

$phRes = $mysqli->query("SELECT rowid FROM llx_c_country WHERE code = 'PH' LIMIT 1");
if (!$phRes || $phRes->num_rows === 0) {
	fwrite(STDERR, "[PSGC] Philippines (PH) not found in llx_c_country.\n");
	exit(1);
}
$phRow = $phRes->fetch_assoc();
$phCountryId = (int) $phRow['rowid'];

function psgc_fetch_json($endpoint) {
	$url = 'https://psgc.cloud/api/' . ltrim($endpoint, '/');
	if (function_exists('curl_init')) {
		$ch = curl_init($url);
		curl_setopt_array($ch, array(
			CURLOPT_RETURNTRANSFER => true,
			CURLOPT_FOLLOWLOCATION => true,
			CURLOPT_TIMEOUT => 15,
			CURLOPT_CONNECTTIMEOUT => 8,
			CURLOPT_USERAGENT => 'BioluceERP-Dolibarr/1.0',
			CURLOPT_HTTPHEADER => array('Accept: application/json'),
		));
		$raw = curl_exec($ch);
		$httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
		curl_close($ch);
		if ($raw === false || $httpCode < 200 || $httpCode >= 300) {
			return null;
		}
	} else {
		$raw = @file_get_contents($url);
		if ($raw === false) {
			return null;
		}
	}
	$decoded = json_decode($raw, true);
	return is_array($decoded) ? $decoded : null;
}

$cacheDir = '/var/www/documents/bioluceui_psgc_cache';
if (!is_dir($cacheDir)) {
	@mkdir($cacheDir, 0775, true);
}

$regions = psgc_fetch_json('regions');
$provinces = psgc_fetch_json('provinces');

if (!$regions || !$provinces) {
	fwrite(STDERR, "[PSGC] Failed to fetch regions/provinces from https://psgc.cloud/api\n");
	exit(1);
}

@file_put_contents($cacheDir . '/regions.json', json_encode($regions));
@file_put_contents($cacheDir . '/provinces.json', json_encode($provinces));

function psgc_clean_utf8($str) {
	$s = trim((string) $str);
	if ($s !== '' && preg_match('/\xC3[\x80-\xBF]/', $s)) {
		$fixed = @mb_convert_encoding($s, 'ISO-8859-1', 'UTF-8');
		if ($fixed !== false && @mb_check_encoding($fixed, 'UTF-8')) {
			$s = $fixed;
		}
	}
	return $s;
}

$regionCount = 0;
$stmtReg = $mysqli->prepare(
	"INSERT INTO llx_c_regions (code_region, fk_pays, cheflieu, tncc, nom, active)
	 VALUES (?, ?, '', 0, ?, 1)
	 ON DUPLICATE KEY UPDATE fk_pays = VALUES(fk_pays), nom = VALUES(nom), active = 1"
);

foreach ($regions as $reg) {
	$code = isset($reg['code']) ? preg_replace('/[^0-9]/', '', (string) $reg['code']) : '';
	$label = isset($reg['name']) ? psgc_clean_utf8($reg['name']) : '';
	if (strlen($code) < 2 || $label === '') {
		continue;
	}
	$regPrefix = (int) substr($code, 0, 2);
	$codeRegion = 18200 + $regPrefix;
	$shortLabel = mb_substr($label, 0, 100, 'UTF-8');
	$stmtReg->bind_param('iis', $codeRegion, $phCountryId, $shortLabel);
	if ($stmtReg->execute()) {
		$regionCount++;
	}
}
$stmtReg->close();

// Upsert provinces + Metro Manila (NCR) into llx_c_departements
$deptCount = 0;
$checkDept = $mysqli->prepare("SELECT rowid FROM llx_c_departements WHERE code_departement = ? AND fk_region = ? LIMIT 1");
$insDept = $mysqli->prepare(
	"INSERT INTO llx_c_departements (code_departement, fk_region, cheflieu, tncc, ncc, nom, active)
	 VALUES (?, ?, '', 0, ?, ?, 1)"
);
$updDept = $mysqli->prepare(
	"UPDATE llx_c_departements SET ncc = ?, nom = ?, active = 1 WHERE rowid = ?"
);

$allDepts = array();
// Add Metro Manila (NCR) so NCR users have an official State/Province entry in Dolibarr
$allDepts[] = array(
	'code_departement' => '13000',
	'fk_region' => 18213,
	'nom' => 'Metro Manila (NCR)',
);

foreach ($provinces as $prov) {
	$pCode = isset($prov['code']) ? preg_replace('/[^0-9]/', '', (string) $prov['code']) : '';
	$pName = isset($prov['name']) ? psgc_clean_utf8($prov['name']) : '';
	if (strlen($pCode) < 5 || $pName === '') {
		continue;
	}
	$regPrefix = (int) substr($pCode, 0, 2);
	$allDepts[] = array(
		'code_departement' => substr($pCode, 0, 5),
		'fk_region' => 18200 + $regPrefix,
		'nom' => mb_substr($pName, 0, 50, 'UTF-8'),
	);
}

foreach ($allDepts as $d) {
	$cDept = $d['code_departement'];
	$fkReg = (int) $d['fk_region'];
	$nom = $d['nom'];
	$ncc = mb_strtoupper($nom, 'UTF-8');

	$checkDept->bind_param('si', $cDept, $fkReg);
	$checkDept->execute();
	$res = $checkDept->get_result();
	if ($res && $res->num_rows > 0) {
		$row = $res->fetch_assoc();
		$rid = (int) $row['rowid'];
		$updDept->bind_param('ssi', $ncc, $nom, $rid);
		if ($updDept->execute()) {
			$deptCount++;
		}
	} else {
		$insDept->bind_param('siss', $cDept, $fkReg, $ncc, $nom);
		if ($insDept->execute()) {
			$deptCount++;
		}
	}
}

$checkDept->close();
$insDept->close();
$updDept->close();
$mysqli->close();

echo "[PSGC] Synced {$regionCount} Philippine regions and {$deptCount} provinces/NCR into Dolibarr (country_id={$phCountryId}).\n";
