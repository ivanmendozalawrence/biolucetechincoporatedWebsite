<?php
/**
 * Bioluce Modern UI — Cache-Revalidated CSS Loader
 * Serving via .css.php allows Dolibarr's main.inc.php to append version/revision
 * query parameters automatically so browsers & Cloudflare never serve stale CSS.
 */
$cssFile = __DIR__ . '/bioluceui.css';
$mtime = @filemtime($cssFile) ?: time();
$etag = '"' . md5($mtime . '-' . (@filesize($cssFile) ?: 0)) . '"';

header('Content-Type: text/css; charset=UTF-8');
header('Cache-Control: no-cache, must-revalidate');
header('Last-Modified: ' . gmdate('D, d M Y H:i:s', $mtime) . ' GMT');
header('ETag: ' . $etag);

if (
	(!empty($_SERVER['HTTP_IF_NONE_MATCH']) && trim($_SERVER['HTTP_IF_NONE_MATCH']) === $etag)
	|| (!empty($_SERVER['HTTP_IF_MODIFIED_SINCE']) && strtotime($_SERVER['HTTP_IF_MODIFIED_SINCE']) >= $mtime)
) {
	http_response_code(304);
	exit;
}

readfile($cssFile);
