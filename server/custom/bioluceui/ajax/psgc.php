<?php
/**
 * Bioluce Modern UI — Cached Philippines PSGC API Proxy (https://psgc.cloud/api)
 * Proxies and disk-caches official Philippine Standard Geographic Code data
 * (Regions, Provinces, Cities/Municipalities, Barangays) for instant zero-lag
 * cascading address dropdowns across all Dolibarr forms.
 */

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: public, max-age=86400');

$type = isset($_GET['type']) ? strtolower(trim((string) $_GET['type'])) : '';
$code = isset($_GET['code']) ? preg_replace('/[^0-9]/', '', (string) $_GET['code']) : '';

$endpoint = '';
$cacheKey = '';

if ($type === 'regions') {
	$endpoint = 'regions';
	$cacheKey = 'regions';
} elseif ($type === 'provinces') {
	if (strlen($code) !== 10) {
		http_response_code(400);
		echo json_encode(array('ok' => false, 'error' => 'Invalid region PSGC code'));
		exit;
	}
	$endpoint = 'regions/' . $code . '/provinces';
	$cacheKey = 'provinces_' . $code;
} elseif ($type === 'cities') {
	if (strlen($code) !== 10) {
		http_response_code(400);
		echo json_encode(array('ok' => false, 'error' => 'Invalid province PSGC code'));
		exit;
	}
	$endpoint = 'provinces/' . $code . '/cities-municipalities';
	$cacheKey = 'cities_' . $code;
} elseif ($type === 'region_cities') {
	if (strlen($code) !== 10) {
		http_response_code(400);
		echo json_encode(array('ok' => false, 'error' => 'Invalid region PSGC code'));
		exit;
	}
	$endpoint = 'regions/' . $code . '/cities-municipalities';
	$cacheKey = 'region_cities_' . $code;
} elseif ($type === 'barangays') {
	if (strlen($code) !== 10) {
		http_response_code(400);
		echo json_encode(array('ok' => false, 'error' => 'Invalid city/municipality PSGC code'));
		exit;
	}
	$endpoint = 'cities-municipalities/' . $code . '/barangays';
	$cacheKey = 'barangays_' . $code;
} else {
	http_response_code(400);
	echo json_encode(array('ok' => false, 'error' => 'Unsupported type. Use regions, provinces, cities, region_cities, or barangays.'));
	exit;
}

$cacheDir = '/var/www/documents/bioluceui_psgc_cache';
if (!is_dir($cacheDir)) {
	@mkdir($cacheDir, 0775, true);
}
$cacheFile = $cacheDir . '/' . $cacheKey . '.json';
$cacheTtl = 604800; // 7 days

$items = null;
$fromCache = false;

if (is_file($cacheFile) && (time() - @filemtime($cacheFile)) < $cacheTtl) {
	$cachedRaw = @file_get_contents($cacheFile);
	if ($cachedRaw !== false) {
		$parsed = json_decode($cachedRaw, true);
		if (is_array($parsed)) {
			$items = $parsed;
			$fromCache = true;
		}
	}
}

if ($items === null) {
	$url = 'https://psgc.cloud/api/' . $endpoint;
	$raw = false;
	$httpCode = 0;

	if (function_exists('curl_init')) {
		$ch = curl_init($url);
		curl_setopt_array($ch, array(
			CURLOPT_RETURNTRANSFER => true,
			CURLOPT_FOLLOWLOCATION => true,
			CURLOPT_TIMEOUT => 12,
			CURLOPT_CONNECTTIMEOUT => 6,
			CURLOPT_USERAGENT => 'BioluceERP-Dolibarr/1.0',
			CURLOPT_HTTPHEADER => array('Accept: application/json'),
		));
		$raw = curl_exec($ch);
		$httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
		curl_close($ch);
	}

	if ($raw === false || $httpCode < 200 || $httpCode >= 300) {
		// Fall back to stale disk cache if upstream is temporarily unavailable
		if (is_file($cacheFile)) {
			$staleRaw = @file_get_contents($cacheFile);
			$staleParsed = $staleRaw !== false ? json_decode($staleRaw, true) : null;
			if (is_array($staleParsed)) {
				$items = $staleParsed;
				$fromCache = true;
			}
		}
		if ($items === null) {
			http_response_code(502);
			echo json_encode(array('ok' => false, 'error' => 'Unable to reach psgc.cloud API'));
			exit;
		}
	} else {
		$decoded = json_decode($raw, true);
		if (!is_array($decoded)) {
			$decoded = array();
		}
		$items = $decoded;
		@file_put_contents($cacheFile, json_encode($items));
	}
}

// Fix upstream double-encoded UTF-8 mojibake from psgc.cloud (e.g. "Las PiÃ±as" -> "Las Piñas")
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

// Normalize and sort cleanly by name (keep Regions in official PSGC order)
$normalized = array();
foreach ($items as $row) {
	if (!is_array($row) || empty($row['code']) || empty($row['name'])) {
		continue;
	}
	$entry = array(
		'code' => (string) $row['code'],
		'name' => psgc_clean_utf8($row['name']),
	);
	if (isset($row['type']) && $row['type'] !== '') {
		$entry['type'] = trim((string) $row['type']);
	}
	if (isset($row['zip_code']) && trim((string) $row['zip_code']) !== '') {
		$entry['zip_code'] = trim((string) $row['zip_code']);
	}
	$normalized[] = $entry;
}

if ($type !== 'regions') {
	usort($normalized, function ($a, $b) {
		return strcasecmp($a['name'], $b['name']);
	});
}

echo json_encode(array(
	'ok' => true,
	'cached' => $fromCache,
	'items' => $normalized,
));
