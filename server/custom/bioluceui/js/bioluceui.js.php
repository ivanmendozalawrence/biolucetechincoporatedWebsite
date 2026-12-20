<?php
/**
 * Bioluce Modern UI — Cache-Revalidated JS Loader
 * Serving via .js.php sends Cache-Control: no-cache, must-revalidate with ETag/Last-Modified
 * so browsers & Cloudflare Tunnel never execute stale cached JS after UI updates.
 */
$jsFile = __DIR__ . '/bioluceui.js';
$mtime = @filemtime($jsFile) ?: time();
$etag = '"' . md5($mtime . '-' . (@filesize($jsFile) ?: 0)) . '"';

header('Content-Type: application/javascript; charset=UTF-8');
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

readfile($jsFile);
