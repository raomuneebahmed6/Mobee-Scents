<?php
// Google Search Console figures for the portal. The owner uploads the key file of a Google "service account"
// that has been added as a user of the property; it stays in data/ (never served) and only reads.
const GSC_SITE = 'https://mobeescents.com/';
const GA_PROPERTY = '571991514';   // Google Analytics property of mobeescents.com (the same key reads it)

function gscHttp($url, $headers, $body, $method = 'POST') {
  if (!function_exists('curl_init')) fail('The server cannot call Google (curl is missing)', 500);
  $c = curl_init($url);
  curl_setopt_array($c, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_POSTFIELDS => $body, CURLOPT_HTTPHEADER => $headers, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20]);
  $r = curl_exec($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE); curl_close($c);
  if ($r === false) fail('Could not reach Google, try again', 502);
  return [$code, json_decode($r, true) ?: []];
}

function gscToken($k, $scope = 'https://www.googleapis.com/auth/webmasters.readonly') {
  $b64 = fn($s) => rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
  $now = time();
  $jwt = $b64(json_encode(['alg' => 'RS256', 'typ' => 'JWT'])) . '.' . $b64(json_encode([
    'iss' => $k['client_email'], 'scope' => $scope,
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

// Search Console often refuses to add a new service account as a user ("email not found"), so the account
// proves ownership of the website itself: Google names a file, we put it on the site, Google reads it.
function gscVerify($k) {
  $token = gscToken($k, 'https://www.googleapis.com/auth/siteverification https://www.googleapis.com/auth/webmasters');
  $head = ['Authorization: Bearer ' . $token, 'Content-Type: application/json'];
  $site = ['type' => 'SITE', 'identifier' => GSC_SITE];
  $api = 'https://www.googleapis.com/siteVerification/v1/';
  $say = fn($r, $code) => clean($r['error']['message'] ?? (string)$code, 200);
  [$code, $r] = gscHttp($api . 'token', $head, json_encode(['site' => $site, 'verificationMethod' => 'FILE']));
  if ($code !== 200) fail('Google did not give a verification file: ' . $say($r, $code), 502);
  $name = (string)($r['token'] ?? '');
  if (!preg_match('/^google[a-z0-9]+\.html$/', $name)) fail('Google sent an unexpected file name', 502);
  if (file_put_contents(__DIR__ . '/../' . $name, 'google-site-verification: ' . $name) === false) fail('Could not save the verification file on the website', 500);
  [$code, $r] = gscHttp($api . 'webResource?verificationMethod=FILE', $head, json_encode(['site' => $site]));
  if ($code !== 200) fail('Google could not verify the website: ' . $say($r, $code), 502);
  [$code, $r] = gscHttp('https://www.googleapis.com/webmasters/v3/sites/' . rawurlencode(GSC_SITE), [$head[0], 'Content-Length: 0'], '', 'PUT');
  if ($code >= 300) fail('Verified, but the property was not added: ' . $say($r, $code), 502);
}

// Visitor figures from Google Analytics for the last $days days (today included)
function gaData($k, $days) {
  $token = gscToken($k, 'https://www.googleapis.com/auth/analytics.readonly');
  $range = [['startDate' => $days === 1 ? 'today' : ($days - 1) . 'daysAgo', 'endDate' => 'today']];
  $report = function ($dims, $metrics, $limit, $byDate = false) use ($range) {
    $r = ['dateRanges' => $range, 'metrics' => array_map(fn($m) => ['name' => $m], $metrics), 'limit' => $limit];
    if ($dims) $r['dimensions'] = array_map(fn($d) => ['name' => $d], $dims);
    if ($dims) $r['orderBys'] = $byDate ? [['dimension' => ['dimensionName' => $dims[0]], 'desc' => true]] : [['metric' => ['metricName' => $metrics[0]], 'desc' => true]];
    return $r;
  };
  $all = ['activeUsers', 'sessions', 'screenPageViews'];
  [$code, $r] = gscHttp('https://analyticsdata.googleapis.com/v1beta/properties/' . GA_PROPERTY . ':batchRunReports',
    ['Authorization: Bearer ' . $token, 'Content-Type: application/json'],
    json_encode(['requests' => [$report([], $all, 1), $report(['date'], $all, 100, true), $report(['pagePath'], ['screenPageViews', 'activeUsers'], 15),
      $report(['sessionDefaultChannelGroup'], ['sessions', 'activeUsers'], 10), $report(['city'], ['activeUsers', 'sessions'], 10)]]));
  if ($code === 403) fail('Google Analytics says this key has no access yet: ' . clean($r['error']['message'] ?? '', 160), 403);
  if ($code !== 200) fail('Google Analytics error: ' . clean($r['error']['message'] ?? (string)$code, 160), 502);
  $rows = fn($i) => array_map(fn($x) => ['key' => $x['dimensionValues'][0]['value'] ?? '', 'v' => array_map(fn($m) => (int)$m['value'], $x['metricValues'])], $r['reports'][$i]['rows'] ?? []);
  return ['total' => $rows(0)[0]['v'] ?? [0, 0, 0], 'dates' => $rows(1), 'pages' => $rows(2), 'sources' => $rows(3), 'cities' => $rows(4)];
}

function search($act, $in, $post) {
  if ($act === 'gsca') {
    session_write_close();
    $k = read('gsc');
    if (empty($k['private_key'])) out(['connected' => false]);
    $days = (int)($_GET['range'] ?? 7); if (!in_array($days, [1, 7, 14, 30, 90], true)) $days = 7;
    $hit = read('gsc-cache')['ga' . $days] ?? null;
    if ($hit && $hit['at'] > time() - 600) out($hit);
    $data = ['connected' => true, 'email' => $k['client_email'], 'at' => time()] + gaData($k, $days);
    change('gsc-cache', function (&$c) use ($data, $days) { $c['ga' . $days] = $data; });
    out($data);
  }
  if ($act === 'gscverify' && $post) {
    session_write_close();
    $k = read('gsc');
    if (empty($k['private_key'])) fail('Connect the key file first');
    gscVerify($k);
    change('gsc-cache', function (&$c) { $c = []; });
    out(['ok' => true]);
  }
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
