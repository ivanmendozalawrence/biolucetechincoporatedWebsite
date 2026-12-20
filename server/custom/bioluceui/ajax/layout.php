<?php
/**
 * Bioluce Modern UI — Per-User Workspace Layout Persistence Endpoint
 * Stores and retrieves the user's Discord-style module ordering, groups, pins,
 * collapsed state, and dashboard widget order inside Dolibarr's llx_user_param table.
 */

if (!defined('NOTOKENRENEWAL')) {
	define('NOTOKENRENEWAL', '1');
}
if (!defined('NOREQUIREMENU')) {
	define('NOREQUIREMENU', '1');
}
if (!defined('NOREQUIREHTML')) {
	define('NOREQUIREHTML', '1');
}
if (!defined('NOREQUIREAJAX')) {
	define('NOREQUIREAJAX', '1');
}

// Load Dolibarr environment from /var/www/html/custom/bioluceui/ajax/layout.php
$res = 0;
if (!$res && file_exists('../../../main.inc.php')) {
	$res = @include '../../../main.inc.php';
}
if (!$res && file_exists('../../../../main.inc.php')) {
	$res = @include '../../../../main.inc.php';
}
if (!$res) {
	http_response_code(500);
	header('Content-Type: application/json; charset=utf-8');
	echo json_encode(array('ok' => false, 'error' => 'Dolibarr core not found'));
	exit;
}

header('Content-Type: application/json; charset=utf-8');

if (empty($user) || empty($user->id)) {
	http_response_code(401);
	echo json_encode(array('ok' => false, 'error' => 'Unauthorized'));
	exit;
}

require_once DOL_DOCUMENT_ROOT.'/core/lib/functions2.lib.php';

$paramKey = 'BIOLUCEUI_WORKSPACE_LAYOUT';
$method = isset($_SERVER['REQUEST_METHOD']) ? strtoupper($_SERVER['REQUEST_METHOD']) : 'GET';

if ($method === 'POST') {
	$raw = file_get_contents('php://input');
	$decoded = json_decode($raw, true);
	if (!is_array($decoded)) {
		http_response_code(400);
		echo json_encode(array('ok' => false, 'error' => 'Invalid JSON payload'));
		exit;
	}
	if (strlen($raw) > 65000) {
		http_response_code(413);
		echo json_encode(array('ok' => false, 'error' => 'Layout payload too large'));
		exit;
	}

	$serialized = json_encode($decoded);
	$params = array($paramKey => $serialized);
	$result = dol_set_user_param($db, $conf, $user, $params);
	echo json_encode(array('ok' => ($result >= 0), 'saved' => true));
	exit;
}

$saved = getDolUserString($paramKey, '');
$layout = null;
if (!empty($saved)) {
	$parsed = json_decode($saved, true);
	if (is_array($parsed)) {
		$layout = $parsed;
	}
}

echo json_encode(array(
	'ok' => true,
	'userId' => (int) $user->id,
	'layout' => $layout,
));
