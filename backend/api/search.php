<?php
// Google Search Console figures for the portal. The owner uploads the key file of a Google "service account"
// that has been added as a user of the property; it stays in data/ (never served) and only reads.
const GSC_SITE = 'https://mobeescents.com/';

function gscHttp($url, $headers, $body) {
  if (!function_exists('curl_init')) fail('The server cannot call Google (curl is missing)', 500);
  $c = curl_init($url);
  curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_HTTPHEADER => $headers, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20]);
  $r = curl_exec($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE); curl_close($c);
  if ($r === false) fail('Could not reach Google, try again', 502);
  return [$code, json_decode($r, true) ?: []];
}

function gscToken($k) {
  $b64 = fn($s) => rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
  $now = time();
  $jwt = $b64(json_encode(['alg' => 'RS256', 'typ' => 'JWT'])) . '.' . $b64(json_encode([
    'iss' => $k['client_email'], 'scope' => 'https://www.googleapis.com/auth/webmasters.readonly',
    'aud' => 'https://oauth2.googleapis.com/token', 'iat' => $now, 'exp' => $now + 3600]));
  if (!@openssl_sign($jwt, $sig, $k['private_key'], 'sha256WithRSAEncryption')) fail('The key file is not a valid Google key');
  [$code, $r] = gscHttp('https://oauth2.googleapis.com/token', ['Content-Type: application/x-www-form-urlencoded'],
    http_build_query(['grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer', 'assertion' => $jwt . '.' . $b64($sig)]));
  if ($code !== 200 || empty($r['access_token'])) fail('Google did not accept the key: ' . clean($r['error_description'] ?? $r['error'] ?? 'unknown', 160), 502);
  return $r['access_token'];
}

function gscQuery($token, $from, $to, $dim, $limit) {
  $q = ['startDate' => $from, 'endDate' => $to, 'rowLimit' => $limit, 'dataState' => 'all'];
  if ($dim) $q['dimensions'] = [$dim];
  [$code, $r] = gscHttp('https://searchconsole.googleapis.com/webmasters/v3/sites/' . rawurlencode(GSC_SITE) . '/searchAnalytics/query',
    ['Authorization: Bearer ' . $token, 'Content-Type: application/json'], json_encode($q));
  if ($code === 403) fail('Google says this key has no access to mobeescents.com. In Search Console add the key email under Settings, Users and permissions.', 403);
  if ($code !== 200) fail('Search Console error: ' . clean($r['error']['message'] ?? (string)$code, 160), 502);
  return array_map(fn($x) => ['key' => $x['keys'][0] ?? '', 'clicks' => $x['clicks'], 'impressions' => $x['impressions'], 'ctr' => $x['ctr'], 'position' => $x['position']], $r['rows'] ?? []);
}

function search($act, $in, $post) {
  if ($act === 'gsckey' && $post) {
    if (!empty($in['remove'])) { change('gsc', function (&$g) { $g = []; }); change('gsc-cache', function (&$c) { $c = []; }); out(['ok' => true]); }
    $k = json_decode((string)($in['key'] ?? ''), true);
    if (!is_array($k) || ($k['type'] ?? '') !== 'service_account' || empty($k['client_email']) || empty($k['private_key'])) fail('That is not a Google service account key file (.json)');
    change('gsc', function (&$g) use ($k) { $g = ['client_email' => $k['client_email'], 'private_key' => $k['private_key']]; });
    change('gsc-cache', function (&$c) { $c = []; });
    out(['ok' => true]);
  }
  if ($act === 'gsc') {
    session_write_close();
    $k = read('gsc');
    if (empty($k['private_key'])) out(['connected' => false]);
    $days = (int)($_GET['range'] ?? 7); if (!in_array($days, [1, 7, 14, 30, 90], true)) $days = 7;
    $hit = read('gsc-cache')[$days] ?? null;
    if ($hit && $hit['at'] > time() - 1800 && empty($_GET['fresh'])) out($hit);
    // Search Console counts days in Pacific time
    $now = new DateTime('now', new DateTimeZone('America/Los_Angeles'));
    $to = $now->format('Y-m-d'); $from = $now->modify('-' . ($days - 1) . ' days')->format('Y-m-d');
    $token = gscToken($k);
    $data = ['connected' => true, 'email' => $k['client_email'], 'at' => time(), 'from' => $from, 'to' => $to,
      'total' => gscQuery($token, $from, $to, null, 1)[0] ?? ['clicks' => 0, 'impressions' => 0, 'ctr' => 0, 'position' => 0],
      'dates' => gscQuery($token, $from, $to, 'date', 100),
      'queries' => gscQuery($token, $from, $to, 'query', 25),
      'pages' => gscQuery($token, $from, $to, 'page', 15)];
    change('gsc-cache', function (&$c) use ($data, $days) { $c[$days] = $data; });
    out($data);
  }
  fail('Unknown request', 404);
}
