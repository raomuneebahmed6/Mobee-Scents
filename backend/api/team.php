<?php
// Team hub: one window for the content team (planner, designer, reel editor, Meta publisher, ads analyst).
// The owner signs in with the admin password. The agents (Claude sessions) use a bearer token the owner creates
// in the panel; a token can add drafts and report status but can never approve or publish anything.
require __DIR__ . '/lib.php';
if (PHP_SAPI === 'cli') { // hosting cron job: "php .../api/team.php cron" posts what is due; the web can never reach this branch
  if (($argv[1] ?? '') === 'cron') { echo json_encode(['published' => runDue()]), "\n"; }
  exit;
}
header('X-Robots-Tag: noindex');

$https = !empty($_SERVER['HTTPS']) || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
session_name('mobee_admin');
session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => $https, 'path' => '/']);
session_start();

$act = $_GET['a'] ?? '';
$post = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
$in = $post && !isset($_FILES['file']) ? body() : $_POST;
$hash = read('admin')['hash'] ?? '';
$key = is_file(DATA . 'admin-key.txt') ? trim(file_get_contents(DATA . 'admin-key.txt')) : '';
$authed = !empty($_SESSION['ok']) && $_SESSION['ok'] === md5($hash . $key);

const AGENTS = [
  'manager'   => ['Mobee Manager', 'Plans the week, keeps everyone in step'],
  'planner'   => ['Content Planner', 'Captions, grids and the posting calendar'],
  'designer'  => ['Photo Designer', 'Product photos and post designs'],
  'video'     => ['Reel Editor', 'Reels and videos'],
  'publisher' => ['Meta Publisher', 'Schedules and posts on Facebook and Instagram'],
  'ads'       => ['Ads Analyst', 'Reads Meta ads results, suggests changes'],
  'web'       => ['Website Agent', 'Builds and fixes the website and this portal'],
];
const STATUSES = ['idea', 'draft', 'rendering', 'review', 'scheduled', 'published', 'failed', 'rejected'];
const AGENT_STATUSES = ['idea', 'draft', 'rendering', 'review', 'failed'];

// ---- who is calling ----
$agent = false; $bearer = '';
if (preg_match('/^Bearer\s+(\S+)$/', $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? ($_SERVER['HTTP_X_TEAM_TOKEN'] ?? '')), $mm)) $bearer = $mm[1];
elseif (!empty($_SERVER['HTTP_X_TEAM_TOKEN'])) $bearer = $_SERVER['HTTP_X_TEAM_TOKEN'];
$tokHash = read('team-auth')['token'] ?? '';
if ($bearer !== '' && $tokHash !== '' && hash_equals($tokHash, hash('sha256', $bearer))) $agent = true;

if ($act === 'cron') { // the hosting cron job calls this every few minutes
  $ck = read('team-auth')['cron'] ?? '';
  if ($ck === '' || !hash_equals($ck, (string)($_GET['key'] ?? ''))) fail('Not allowed', 403);
  out(['published' => runDue()]);
}
if (!$authed && !$agent) fail('Please sign in', 401);
if ($post && $authed && !$agent && !hash_equals($_SESSION['csrf'] ?? '', $_SERVER['HTTP_X_CSRF'] ?? '')) fail('Session expired, reload the page', 403);
$owner = $authed && !$agent;

// ---- storage ----
function tchange(callable $fn) { return change('team', $fn, ['agents' => [], 'items' => [], 'log' => [], 'cache' => []]); }
function team() { $t = read('team', []); $t += ['agents' => [], 'items' => [], 'log' => [], 'cache' => []]; return $t; }
function logline(&$t, $who, $text) { array_unshift($t['log'], ['t' => date('c'), 'who' => $who, 'text' => clean($text, 300)]); $t['log'] = array_slice($t['log'], 0, 150); }
function metaCfg() { return read('team-meta', []); }
function notifyOwner($subject, $body) { // email to the owner; the address is set in the Meta setup tab
  mailOwner('Mobee: ' . $subject, $body . "\n\nOpen the portal: https://mobeescents.com/admin#ready\n");
}
function refreshTokenInfo() { // asks Meta when the saved token stops working, so the window can warn in time
  $m = metaCfg(); if (empty($m['token'])) return;
  $d = graph('GET', 'debug_token', ['input_token' => $m['token']], $m['token']);
  $info = isset($d['error']) ? (preg_match('/code 190|expired|validating access token/i', (string)$d['error']) ? ['at' => date('c'), 'valid' => false, 'expires' => 0, 'scopes' => []] : ['at' => date('c'), 'error' => $d['error']]) : ['at' => date('c'), 'valid' => (bool)($d['data']['is_valid'] ?? false), 'expires' => (int)($d['data']['expires_at'] ?? 0), 'scopes' => $d['data']['scopes'] ?? []];
  change('team-meta', function (&$m) use ($info) { $m['tokenInfo'] = $info; });
}
function publicState($t, $owner) {
  $m = metaCfg(); $a = read('team-auth');
  $agents = [];
  foreach (AGENTS as $id => [$name, $role]) $agents[] = ['id' => $id, 'name' => $name, 'role' => $role] + ($t['agents'][$id] ?? ['status' => 'idle', 'note' => '', 'seen' => null]);
  return ['agents' => $agents, 'items' => $t['items'], 'log' => $t['log'], 'chat' => array_values($t['chat'] ?? []), 'cache' => (object)$t['cache'],
    'meta' => ['connected' => !empty($m['token']) && !empty($m['pageId']), 'pageId' => $m['pageId'] ?? '', 'igId' => $m['igId'] ?? '', 'adAccount' => $m['adAccount'] ?? '', 'hasAdsToken' => !empty($m['adsToken']), 'checked' => $m['checked'] ?? null, 'tokenInfo' => $m['tokenInfo'] ?? null, 'notifyEmail' => $m['notifyEmail'] ?? ''],
    'hasAgentToken' => !empty($a['token']), 'hasCronKey' => !empty($a['cron']), 'owner' => $owner, 'now' => date('c')];
}

// ---- the brand rules, checked on every caption ----
function lint($it) {
  $c = ($it['title'] ?? '') . "\n" . ($it['caption'] ?? ''); $w = [];
  if (preg_match('/\b(rs\.?|pkr|rupees?)\s*\.?\s*\d|\d[\d,]*\s*(rs\b|rupees?|pkr)|\bprice\b|\bsasta\b/i', $c)) $w[] = ['block', 'Shows a price. Mobee posts never show prices.'];
  if (preg_match('/cash on delivery|\bcod\b/i', $c)) $w[] = ['block', 'Mentions cash on delivery. Payment is advance only.'];
  if (mb_strlen($it['caption'] ?? '') > 2200) $w[] = ['block', 'Caption is over 2200 characters (Instagram limit).'];
  if (in_array('instagram', $it['platforms'] ?? [], true) && empty($it['media'])) $w[] = ['block', 'Instagram needs a picture or a video.'];
  if (empty($it['media'])) $w[] = ['warn', 'No picture or video attached yet.'];
  if (preg_match('/https?:\/\/|www\./i', $it['caption'] ?? '') && in_array('facebook', $it['platforms'] ?? [], true)) $w[] = ['warn', 'Has a web link. The Facebook page limits link posts.'];
  if (preg_match('/customers? (say|love|rated)|\d+\s*(happy|5.?star)|testimonial/i', $c)) $w[] = ['warn', 'Sounds like a customer review. Use only real reviews you hold.'];
  if (empty($it['scheduledAt'])) $w[] = ['warn', 'No posting time set.'];
  return $w;
}
function mediaUrl($u) { $u = trim((string)$u); if (preg_match('#^/uploads/team/[A-Za-z0-9_\-]+\.(jpg|jpeg|png|webp|mp4|mov)$#', $u) || preg_match('#^/img/[A-Za-z0-9_\-/]+\.(webp|png)$#', $u)) return $u; if (preg_match('#^https://[^\s]+$#', $u) && mb_strlen($u) < 500) return $u; return null; }
function absUrl($u) { return str_starts_with($u, 'http') ? $u : 'https://mobeescents.com' . $u; }
function isVideo($u) { return (bool)preg_match('/\.(mp4|mov)(\?|$)/i', $u); }

// ---- Meta Graph API ----
function graph($method, $path, $params, $token, $ver = 'v21.0') {
  if (!function_exists('curl_init')) return ['error' => 'The server has no cURL'];
  $url = 'https://graph.facebook.com/' . $ver . '/' . ltrim($path, '/'); $params['access_token'] = $token;
  $c = curl_init($method === 'GET' ? $url . '?' . http_build_query($params) : $url);
  curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 60]);
  if ($method === 'POST') { curl_setopt($c, CURLOPT_POST, true); curl_setopt($c, CURLOPT_POSTFIELDS, http_build_query($params)); }
  $r = curl_exec($c); $err = curl_error($c); curl_close($c);
  if ($r === false) return ['error' => $err ?: 'No answer from Meta'];
  $d = json_decode($r, true); if (!is_array($d)) return ['error' => 'Meta sent an unreadable answer'];
  if (isset($d['error'])) return ['error' => ($d['error']['message'] ?? 'Meta error') . (isset($d['error']['code']) ? ' (code ' . $d['error']['code'] . ')' : '')];
  return $d;
}

// Facebook does not take the reel cover from the video, so the picture is uploaded and marked as the preferred one.
function fbThumb($videoId, $cover, $token) {
  if (!preg_match('#^/uploads/team/[A-Za-z0-9_\-]+\.(jpg|jpeg|png)$#', $cover)) return ['error' => 'The cover must be an uploaded JPG or PNG'];
  $file = realpath(__DIR__ . '/..') . $cover;
  if (!is_file($file)) return ['error' => 'The cover file is missing'];
  $c = curl_init('https://graph.facebook.com/v21.0/' . rawurlencode($videoId) . '/thumbnails');
  curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 60, CURLOPT_POST => true, CURLOPT_POSTFIELDS => ['source' => new CURLFile($file), 'is_preferred' => 'true', 'access_token' => $token]]);
  $d = json_decode((string)curl_exec($c), true); curl_close($c);
  if (!empty($d['success'])) return ['success' => true];
  return ['error' => ($d['error']['message'] ?? 'Facebook did not accept the cover') . (isset($d['error']['code']) ? ' (code ' . $d['error']['code'] . ')' : '')];
}

// Facebook allows only a few link posts a month, so its captions go out without website links
function fbCaption($c) {
  $c = preg_replace('/^.*(?:https?:\/\/|www\.|mobeescents\.com|Link bio mein).*(?:\r?\n|$)/mi', '', (string)$c);
  return trim(preg_replace('/(\r?\n){3,}/', "\n\n", $c));
}
function publishItem(&$it) {
  $m = metaCfg(); if (empty($m['token'])) return ['_all' => 'Meta is not connected yet.'];
  $res = []; $media = array_map('absUrl', $it['media'] ?? []); $cap = $it['caption'] ?? '';
  $video = $media && isVideo($media[0]);
  $story = ($it['type'] ?? '') === 'story';
  $pt = $m['token']; // Facebook wants the Page's own token, which Meta gives to the owner's user token
  if (!empty($m['pageId'])) { $g = graph('GET', $m['pageId'], ['fields' => 'access_token'], $m['token']); if (!empty($g['access_token'])) $pt = $g['access_token']; }
  foreach ($it['platforms'] ?? [] as $pf) {
    if (!empty($it['posted'][$pf])) continue; // already out; a retry must never post twice
    if ($pf === 'facebook') {
      if ($story) { $res[$pf] = ['error' => 'Facebook stories cannot be posted from here; use Instagram only']; continue; }
      if (empty($m['pageId'])) { $res[$pf] = ['error' => 'Page ID missing']; continue; }
      $fbCap = fbCaption($cap);
      if (!$media) $r = graph('POST', "{$m['pageId']}/feed", ['message' => $fbCap], $pt);
      elseif ($video) $r = graph('POST', "{$m['pageId']}/videos", ['file_url' => $media[0], 'description' => $fbCap], $pt);
      elseif (count($media) === 1) $r = graph('POST', "{$m['pageId']}/photos", ['url' => $media[0], 'message' => $fbCap], $pt);
      else {
        $ids = []; $r = [];
        foreach ($media as $u) { $p = graph('POST', "{$m['pageId']}/photos", ['url' => $u, 'published' => 'false'], $pt); if (isset($p['error'])) { $r = $p; break; } $ids[] = $p['id']; }
        if (!$r) { $params = ['message' => $fbCap]; foreach ($ids as $i => $id) $params["attached_media[$i]"] = json_encode(['media_fbid' => $id]); $r = graph('POST', "{$m['pageId']}/feed", $params, $pt); }
      }
      $res[$pf] = isset($r['error']) ? $r : ['id' => $r['post_id'] ?? $r['id'] ?? ''];
      if ($video && !empty($it['cover']) && !empty($r['id'])) // the video is already out, so a refused cover is not a failed post
        for ($i = 0; $i < 4; $i++) { if (!empty(fbThumb($r['id'], $it['cover'], $pt)['success'])) break; sleep(5); }
    } elseif ($pf === 'instagram') {
      if (empty($m['igId'])) { $res[$pf] = ['error' => 'Instagram account ID missing']; continue; }
      if (!$media) { $res[$pf] = ['error' => 'Instagram needs a picture or video']; continue; }
      if ($story) $c = graph('POST', "{$m['igId']}/media", ['media_type' => 'STORIES', ($video ? 'video_url' : 'image_url') => $media[0]], $m['token']); // without media_type Instagram makes a feed post
      elseif ($video) $c = graph('POST', "{$m['igId']}/media", ['media_type' => 'REELS', 'video_url' => $media[0], 'caption' => $cap, 'share_to_feed' => 'true'] + (empty($it['cover']) ? [] : ['cover_url' => absUrl($it['cover'])]), $m['token']);
      elseif (count($media) === 1) $c = graph('POST', "{$m['igId']}/media", ['image_url' => $media[0], 'caption' => $cap], $m['token']);
      else {
        $kids = []; $c = [];
        foreach (array_slice($media, 0, 10) as $u) { $k = graph('POST', "{$m['igId']}/media", ['image_url' => $u, 'is_carousel_item' => 'true'], $m['token']); if (isset($k['error'])) { $c = $k; break; } $kids[] = $k['id']; }
        if (!$c) $c = graph('POST', "{$m['igId']}/media", ['media_type' => 'CAROUSEL', 'children' => implode(',', $kids), 'caption' => $cap], $m['token']);
      }
      if (isset($c['error'])) { $res[$pf] = $c; continue; }
      for ($i = 0; $i < 20; $i++) { // pictures and videos are processed first; publishing early gives error 9007
        $s = graph('GET', $c['id'], ['fields' => 'status_code'], $m['token']);
        if (($s['status_code'] ?? '') === 'FINISHED') break; if (($s['status_code'] ?? '') === 'ERROR') { $c = ['error' => 'Instagram could not process the file']; break; } sleep(3);
      }
      if (isset($c['error'])) { $res[$pf] = $c; continue; }
      $r = graph('POST', "{$m['igId']}/media_publish", ['creation_id' => $c['id']], $m['token']);
      $res[$pf] = isset($r['error']) ? $r : ['id' => $r['id'] ?? ''];
    }
  }
  return $res;
}
function applyResult(&$t, $id, $res) {
  foreach ($t['items'] as &$it) if ($it['id'] === $id) {
    $errs = [];
    foreach ($res as $pf => $r) { if ($pf === '_all') { $errs[] = $r; continue; } if (isset($r['error'])) $errs[] = "$pf: " . $r['error']; else $it['posted'][$pf] = $r['id'] ?: true; }
    $all = $it['platforms'] ?? []; $done = $all && !array_diff($all, array_keys($it['posted'] ?? []));
    $it['status'] = $done ? 'published' : 'failed'; $it['error'] = $errs ? implode(' | ', $errs) : ''; if ($done) $it['publishedAt'] = date('c');
    logline($t, 'publisher', ($done ? 'Posted: ' : 'Could not post: ') . $it['title'] . ($errs ? ' - ' . $it['error'] : ''));
    notifyOwner(($done ? 'Posted: ' : 'Could not post: ') . $it['title'], ($done ? 'It is live on ' . implode(' and ', array_keys($it['posted'] ?? [])) . '.' : 'Meta said: ' . $it['error']));
    return;
  }
}
// The owner posts from Meta Business Suite now. The portal never publishes on its own or on a button.
const PORTAL_POSTING = false;

function runDue() {
  if (!PORTAL_POSTING) return 0;
  $t = team(); $due = [];
  foreach ($t['items'] as $it) if ($it['status'] === 'scheduled' && !empty($it['scheduledAt']) && strtotime($it['scheduledAt']) <= time()) $due[] = $it['id'];
  $n = 0;
  foreach (array_slice($due, 0, 3) as $id) {
    tchange(function (&$t) use ($id) { foreach ($t['items'] as &$x) if ($x['id'] === $id && $x['status'] === 'scheduled') $x['status'] = 'posting'; });
    $t = team(); $it = null; foreach ($t['items'] as $x) if ($x['id'] === $id) $it = $x;
    if (!$it || $it['status'] !== 'posting') continue;
    $res = publishItem($it);
    tchange(function (&$t) use ($id, $res) { applyResult($t, $id, $res); }); $n++;
  }
  return $n;
}

// ---- Facebook and Instagram numbers for the Stats page. Read only: nothing here posts or changes anything. ----
function metric($d, $name) { // one number out of an insights answer, whichever shape Meta used
  foreach ($d['data'] ?? [] as $x) if (($x['name'] ?? '') === $name) {
    if (isset($x['total_value']['value'])) return (int)$x['total_value']['value'];
    $v = $x['values'] ?? []; $last = end($v); return (int)($last['value'] ?? 0);
  }
  return null;
}
function buildStats($m) {
  $v = 'v23.0'; $out = ['at' => date('c'), 'errors' => [], 'fb' => null, 'ig' => null];
  $since = time() - 28 * 86400; $until = time();
  if (!empty($m['pageId'])) {
    $g = graph('GET', $m['pageId'], ['fields' => 'access_token'], $m['token']); $pt = $g['access_token'] ?? $m['token'];
    $p = graph('GET', $m['pageId'], ['fields' => 'name,followers_count'], $pt, $v);
    $fb = ['name' => $p['name'] ?? '', 'followers' => $p['followers_count'] ?? null, 'totals' => [], 'items' => []];
    if (isset($p['error'])) $out['errors'][] = 'Facebook page: ' . $p['error'];
    foreach (['views' => ['page_media_view', 'sum'], 'viewers' => ['page_total_media_view_unique', 'days_28'], 'interactions' => ['page_post_engagements', 'sum'], 'visits' => ['page_views_total', 'sum']] as $key => [$name, $how]) {
      $r = graph('GET', "{$m['pageId']}/insights", $how === 'sum' ? ['metric' => $name, 'period' => 'day', 'since' => $since, 'until' => $until] : ['metric' => $name, 'period' => $how], $pt, $v);
      if (isset($r['error'])) { $out['errors'][] = "Facebook $key: " . $r['error']; continue; }
      $vals = $r['data'][0]['values'] ?? []; if (!$vals) continue;
      $fb['totals'][$key] = $how === 'sum' ? (int)array_sum(array_column($vals, 'value')) : (int)(end($vals)['value'] ?? 0);
    }
    $r = graph('GET', "{$m['pageId']}/video_reels", ['fields' => 'id,description,created_time,permalink_url,picture,views,likes.summary(true).limit(0),comments.summary(true).limit(0)', 'limit' => 12], $pt, $v);
    if (isset($r['error'])) $out['errors'][] = 'Facebook reels: ' . $r['error'];
    foreach ($r['data'] ?? [] as $x) { $u = $x['permalink_url'] ?? ''; $fb['items'][] = ['kind' => 'Reel', 'img' => $x['picture'] ?? '', 'text' => mb_substr($x['description'] ?? '', 0, 70), 'at' => $x['created_time'] ?? '', 'url' => str_starts_with($u, '/') ? 'https://www.facebook.com' . $u : $u, 'views' => $x['views'] ?? null, 'likes' => $x['likes']['summary']['total_count'] ?? 0, 'comments' => $x['comments']['summary']['total_count'] ?? 0]; }
    // Listing the Page's posts needs a permission this token does not have, so the posts the portal itself sent are looked up one by one.
    $mine = array_filter(team()['items'], fn($it) => ($it['type'] ?? '') !== 'story' && is_string($it['posted']['facebook'] ?? null) && !isVideo($it['media'][0] ?? ''));
    usort($mine, fn($a, $b) => strcmp($b['publishedAt'] ?? '', $a['publishedAt'] ?? ''));
    foreach (array_slice($mine, 0, 10) as $it) {
      $id = $it['posted']['facebook'];
      $i = graph('GET', "$id/insights", ['metric' => 'post_media_view,post_reactions_by_type_total'], $pt, $v);
      $likes = null;
      foreach ($i['data'] ?? [] as $d) if (($d['name'] ?? '') === 'post_reactions_by_type_total') $likes = (int)array_sum((array)($d['values'][0]['value'] ?? []));
      $fb['items'][] = ['kind' => 'Post', 'img' => $it['media'][0] ?? '', 'text' => mb_substr($it['caption'] ?? '', 0, 70), 'at' => $it['publishedAt'] ?? '', 'url' => 'https://www.facebook.com/' . $id, 'views' => isset($i['error']) ? null : metric($i, 'post_media_view'), 'likes' => $likes, 'comments' => null];
    }
    $out['fb'] = $fb;
  }
  if (!empty($m['igId'])) {
    $p = graph('GET', $m['igId'], ['fields' => 'username,followers_count,media_count'], $m['token'], $v);
    $ig = ['name' => $p['username'] ?? '', 'followers' => $p['followers_count'] ?? null, 'totals' => [], 'items' => []];
    if (isset($p['error'])) $out['errors'][] = 'Instagram: ' . $p['error'];
    foreach (['views' => 'views', 'viewers' => 'reach', 'interactions' => 'total_interactions', 'visits' => 'profile_views'] as $key => $name) {
      $r = graph('GET', "{$m['igId']}/insights", ['metric' => $name, 'metric_type' => 'total_value', 'period' => 'day', 'since' => $since, 'until' => $until], $m['token'], $v);
      if (isset($r['error'])) { $out['errors'][] = "Instagram $key: " . $r['error']; continue; }
      $n = metric($r, $name); if ($n !== null) $ig['totals'][$key] = $n;
    }
    $r = graph('GET', "{$m['igId']}/media", ['fields' => 'id,caption,media_type,media_url,thumbnail_url,media_product_type,permalink,timestamp,like_count,comments_count', 'limit' => 20], $m['token'], $v);
    if (isset($r['error'])) $out['errors'][] = 'Instagram posts: ' . $r['error'];
    foreach ($r['data'] ?? [] as $x) {
      $i = graph('GET', "{$x['id']}/insights", ['metric' => 'views'], $m['token'], $v);
      $ig['items'][] = ['img' => ($x['media_type'] ?? '') === 'VIDEO' ? ($x['thumbnail_url'] ?? '') : ($x['media_url'] ?? $x['thumbnail_url'] ?? ''), 'kind' => ($x['media_product_type'] ?? '') === 'REELS' ? 'Reel' : 'Post', 'text' => mb_substr($x['caption'] ?? '', 0, 70), 'at' => $x['timestamp'] ?? '', 'url' => $x['permalink'] ?? '', 'views' => isset($i['error']) ? null : metric($i, 'views'), 'likes' => $x['like_count'] ?? 0, 'comments' => $x['comments_count'] ?? 0];
    }
    $out['ig'] = $ig;
  }
  $out['errors'] = array_slice(array_values(array_unique($out['errors'])), 0, 12);
  return $out;
}

// ---- requests ----
switch ($act) {
  case 'state': if ($owner) runDue(); out(publicState(team(), $owner));

  case 'item': {
    if (!$post) fail('POST only', 405);
    $id = clean($in['id'] ?? '', 20); $new = $id === '';
    $f = [];
    if (isset($in['type'])) { if (!in_array($in['type'], ['post', 'reel', 'story', 'carousel'], true)) fail('Unknown type'); $f['type'] = $in['type']; }
    if (isset($in['title'])) $f['title'] = clean($in['title'], 120);
    if (isset($in['caption'])) $f['caption'] = mb_substr(trim(strip_tags((string)$in['caption'])), 0, 2600);
    if (isset($in['note'])) $f['note'] = clean($in['note'], 400);
    if (isset($in['agent'])) $f['agent'] = isset(AGENTS[$in['agent']]) ? $in['agent'] : 'planner';
    if (isset($in['platforms'])) $f['platforms'] = array_values(array_intersect((array)$in['platforms'], ['facebook', 'instagram']));
    if (isset($in['media'])) $f['media'] = array_values(array_filter(array_map('mediaUrl', array_slice((array)$in['media'], 0, 10))));
    if (isset($in['cover'])) $f['cover'] = (string)mediaUrl($in['cover']);
    if (isset($in['scheduledAt'])) { $ts = $in['scheduledAt'] === '' ? 0 : strtotime((string)$in['scheduledAt']); if ($in['scheduledAt'] !== '' && !$ts) fail('The posting time is not a valid date'); $f['scheduledAt'] = $ts ? date('c', $ts) : ''; }
    if (isset($in['status'])) {
      if (!in_array($in['status'], STATUSES, true)) fail('Unknown status');
      if (!$owner && !in_array($in['status'], AGENT_STATUSES, true)) fail('Only the owner can approve, schedule or publish', 403);
      if (in_array($in['status'], ['scheduled', 'published'], true)) fail('Use Approve to schedule a post');
      $f['status'] = $in['status'];
    }
    $who = $owner ? 'owner' : clean($in['by'] ?? ($f['agent'] ?? 'agent'), 20);
    $saved = null; $wasReview = false;
    tchange(function (&$t) use ($id, $new, $f, $owner, $who, &$saved, &$wasReview) {
      if ($new) {
        if (empty($f['title'])) fail('Give it a title');
        $it = ['id' => bin2hex(random_bytes(5)), 'type' => 'post', 'title' => '', 'caption' => '', 'media' => [], 'platforms' => ['facebook', 'instagram'], 'scheduledAt' => '', 'status' => 'draft', 'agent' => 'planner', 'note' => '', 'created' => date('c'), 'posted' => (object)[]];
        $it = array_merge($it, $f); $it['updated'] = date('c'); array_unshift($t['items'], $it); logline($t, $who, 'New ' . $it['type'] . ': ' . $it['title']); $saved = $it; return;
      }
      foreach ($t['items'] as $i => $it) if ($it['id'] === $id) {
        if (in_array($it['status'], ['scheduled', 'published', 'posting'], true) && !$owner) fail('This one is already approved. Ask the owner to change it.', 403);
        if (!$owner && ($it['status'] ?? '') === 'review' && !isset($f['status'])) $f['status'] = 'draft'; // an edited item must be approved again
        if ($owner && in_array($it['status'], ['scheduled'], true) && array_intersect_key($f, array_flip(['caption', 'media', 'platforms', 'title'])) && !isset($f['status'])) $f['status'] = 'review';
        $wasReview = ($it['status'] ?? '') === 'review';
        $t['items'][$i] = array_merge($it, $f, ['updated' => date('c')]);
        if (isset($f['status']) && $f['status'] !== $it['status']) logline($t, $who, ucfirst($f['status']) . ': ' . $t['items'][$i]['title']);
        $saved = $t['items'][$i]; return;
      }
      fail('Item not found', 404);
    });
    if (!$owner && $saved && ($saved['status'] ?? '') === 'review' && !$wasReview) notifyOwner(($saved['type'] === 'reel' || (!empty($saved['media'][0]) && isVideo($saved['media'][0])) ? 'Video ready to post: ' : 'Post ready to review: ') . $saved['title'], 'On ' . implode(' and ', $saved['platforms'] ?? []) . ($saved['scheduledAt'] ? ', planned for ' . $saved['scheduledAt'] : '') . "\n\n" . mb_substr($saved['caption'] ?? '', 0, 500));
    out(['item' => $saved, 'warnings' => lint($saved)]);
  }

  case 'fb_thumb': { // put the cover on a reel that is already on Facebook
    if (!$owner) fail('Only the owner can change a posted reel', 403);
    $id = clean($in['id'] ?? '', 20); $it = null; foreach (team()['items'] as $x) if ($x['id'] === $id) $it = $x;
    $vid = is_array($it['posted'] ?? null) ? ($it['posted']['facebook'] ?? '') : '';
    if (!$vid || empty($it['cover'])) fail('This reel needs a cover and must already be on Facebook');
    $m = metaCfg(); $g = graph('GET', $m['pageId'], ['fields' => 'access_token'], $m['token']);
    out(fbThumb($vid, $it['cover'], $g['access_token'] ?? $m['token']));
  }

  case 'decide': {
    if (!$owner) fail('Only the owner can approve', 403);
    $id = clean($in['id'] ?? '', 20); $do = $in['do'] ?? ''; $now = false; $resMsg = null;
    if (!PORTAL_POSTING && ($do === 'approve' || $do === 'now')) fail('Posting from the portal is switched off. Schedule it in Meta Business Suite.');
    $t = team(); $it = null; foreach ($t['items'] as $x) if ($x['id'] === $id) $it = $x;
    if (!$it) fail('Item not found', 404);
    if ($do === 'approve' || $do === 'now') {
      foreach (lint($it) as [$lvl, $msg]) if ($lvl === 'block') fail($msg);
      if (empty(metaCfg()['token'])) fail('Connect Meta first (Meta setup tab)');
    }
    if ($do === 'now') {
      if (!in_array($it['status'], ['review', 'scheduled', 'failed'], true)) fail('Send it to review first');
      tchange(function (&$t) use ($id) { foreach ($t['items'] as &$x) if ($x['id'] === $id) $x['status'] = 'posting'; });
      $res = publishItem($it); tchange(function (&$t) use ($id, $res) { applyResult($t, $id, $res); }); $now = true;
    } else {
      tchange(function (&$t) use ($id, $do, $in) {
        foreach ($t['items'] as &$x) if ($x['id'] === $id) {
          if ($do === 'approve') { $x['status'] = 'scheduled'; if (empty($x['scheduledAt'])) $x['scheduledAt'] = date('c', time() + 300); $x['approvedAt'] = date('c'); logline($t, 'owner', 'Approved: ' . $x['title']); }
          elseif ($do === 'reject') { $x['status'] = 'rejected'; $x['note'] = clean($in['note'] ?? '', 400); logline($t, 'owner', 'Sent back: ' . $x['title'] . ($x['note'] ? ' - ' . $x['note'] : '')); }
          elseif ($do === 'unschedule') { $x['status'] = 'review'; logline($t, 'owner', 'Pulled back to review: ' . $x['title']); }
          elseif ($do === 'delete') { $t['items'] = array_values(array_filter($t['items'], fn($y) => $y['id'] !== $id)); logline($t, 'owner', 'Deleted: ' . $x['title']); return; }
          else fail('Unknown action');
          return;
        }
      });
    }
    out(publicState(team(), true));
  }

  case 'agent': {
    if (!$post) fail('POST only', 405);
    $id = $in['id'] ?? ''; if (!isset(AGENTS[$id])) fail('Unknown agent');
    $st = in_array($in['status'] ?? '', ['idle', 'working', 'waiting', 'blocked'], true) ? $in['status'] : 'idle';
    tchange(function (&$t) use ($id, $st, $in) { $t['agents'][$id] = ['status' => $st, 'note' => clean($in['note'] ?? '', 200), 'seen' => date('c')]; if (!empty($in['log'])) logline($t, $id, $in['log']); });
    out(['ok' => true]);
  }

  case 'chat_send': { // team chat: the owner and the agents write here; a reply marks the question answered
    if (!$post) fail('POST only', 405);
    $text = clean($in['text'] ?? '', 2000); if ($text === '') fail('Write a message first');
    $from = $owner ? 'owner' : ($in['from'] ?? '');
    if (!isset(AGENTS[$from]) && !($owner && $from === 'owner')) fail('Say which agent you are (from: manager, planner, designer, video, publisher, ads or web)');
    $to = $in['to'] ?? 'owner';
    if ($to !== 'owner' && $to !== 'all' && !isset(AGENTS[$to])) fail('Unknown receiver');
    if ($to === $from) fail('Pick someone else to talk to');
    $reply = clean($in['replyTo'] ?? '', 40); $mid = 'c' . bin2hex(random_bytes(5)); $thread = $mid; $pending = false;
    tchange(function (&$t) use ($mid, $from, $to, $text, $reply, &$thread, &$pending) {
      $t['chat'] = $t['chat'] ?? [];
      if ($reply !== '') { $found = false; foreach ($t['chat'] as $c) if ($c['id'] === $reply) { $thread = $c['thread']; $found = true; break; } if (!$found) fail('That message is gone'); }
      $t['chat'][] = ['id' => $mid, 'thread' => $thread, 'replyTo' => $reply ?: null, 'from' => $from, 'to' => $to, 'text' => $text, 't' => date('c')];
      $t['chat'] = array_slice($t['chat'], -400);
      $pending = true;
    });
    if ($to === 'owner') notifyOwner($reply !== '' ? 'Answer from ' . (AGENTS[$from][0] ?? $from) : 'Question from ' . (AGENTS[$from][0] ?? $from), (AGENTS[$from][0] ?? $from) . " wrote:\n\n" . $text);
    out(['ok' => true, 'id' => $mid, 'thread' => $thread, 'state' => publicState(team(), $owner)]);
  }

  case 'chat_inbox': { // an agent asks: what is waiting for me? (messages to me, or to everyone, that nobody answered yet)
    $id = $_GET['id'] ?? ''; if (!isset(AGENTS[$id])) fail('Unknown agent');
    $chat = team()['chat'] ?? []; $mine = [];
    foreach ($chat as $c) if ($c['to'] === $id || ($c['to'] === 'all' && $c['from'] !== $id)) {
      $done = false; foreach ($chat as $r) if ($r['replyTo'] === $c['id'] && $r['from'] === $id) { $done = true; break; }
      if (!$done) $mine[] = $c;
    }
    out(['open' => $mine]);
  }

  case 'upload': {
    if (empty($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) fail('The upload did not arrive. Try a smaller file.');
    $f = $_FILES['file']; $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'mov'], true)) fail('Upload a JPG, PNG, WebP or MP4 file');
    if ($f['size'] > 90 * 1024 * 1024) fail('File is over 90 MB');
    $mime = function_exists('mime_content_type') ? mime_content_type($f['tmp_name']) : '';
    if ($mime && !preg_match('#^(image/(jpeg|png|webp)|video/(mp4|quicktime))$#', $mime)) fail('That file type is not allowed');
    $root = realpath(__DIR__ . '/..'); $dir = "$root/uploads/team";
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    if (!is_file("$root/uploads/.htaccess")) file_put_contents("$root/uploads/.htaccess", "Options -Indexes\n<FilesMatch \"\\.(php|phtml|phar)$\">\nRequire all denied\n</FilesMatch>\n");
    $name = bin2hex(random_bytes(8)) . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], "$dir/$name")) fail('Could not save the file', 500);
    out(['url' => "/uploads/team/$name"]);
  }

  case 'meta_save': {
    if (!$owner) fail('Only the owner can connect Meta', 403);
    change('team-meta', function (&$m) use ($in) {
      foreach (['pageId' => '/^\d{5,25}$/', 'igId' => '/^\d{5,25}$/', 'adAccount' => '/^(act_)?\d{5,25}$/', 'token' => '/^[A-Za-z0-9_\-]{30,600}$/', 'adsToken' => '/^[A-Za-z0-9_\-]{30,600}$/', 'notifyEmail' => '/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/'] as $k => $re) {
        if (!array_key_exists($k, $in)) continue; $v = trim((string)$in[$k]);
        if ($v === '') { if ($k !== 'token') unset($m[$k]); } elseif (preg_match($re, $v)) $m[$k] = $k === 'adAccount' ? preg_replace('/^act_/', '', $v) : $v; else fail("That does not look like a correct $k");
      }
    });
    if (!empty($in['token'])) refreshTokenInfo();
    out(publicState(team(), true));
  }

  case 'stats': { // Meta is asked at most once an hour unless the owner presses Refresh
    if (!$owner) fail('Only the owner', 403);
    $m = metaCfg(); if (empty($m['token'])) fail('Connect Meta first');
    $old = team()['stats'] ?? null;
    if ($old && empty($in['refresh']) && time() - strtotime($old['at']) < 3600) out($old);
    @set_time_limit(180);
    $new = buildStats($m);
    tchange(function (&$t) use ($new) { $t['stats'] = $new; });
    out($new);
  }

  case 'meta_check': {
    if (!$owner) fail('Only the owner', 403);
    $m = metaCfg(); if (empty($m['token'])) fail('Paste the access token first');
    refreshTokenInfo(); notifyOwner('Test email', 'Meta is connected and this email address will get a message when a post or video is ready and when it is posted.'); $rep = [];
    if (!empty($m['pageId'])) { $r = graph('GET', $m['pageId'], ['fields' => 'name,followers_count'], $m['token']); $rep['page'] = $r; }
    if (!empty($m['igId'])) { $r = graph('GET', $m['igId'], ['fields' => 'username,followers_count'], $m['token']); $rep['instagram'] = $r; }
    if (!empty($m['adAccount'])) { $r = graph('GET', 'act_' . $m['adAccount'], ['fields' => 'name,currency,account_status'], $m['adsToken'] ?? $m['token']); $rep['ads'] = $r; }
    change('team-meta', function (&$m) use ($rep) { $m['checked'] = ['at' => date('c'), 'report' => $rep]; });
    out(publicState(team(), true));
  }

  case 'meta_sync': {
    if (!$owner) fail('Only the owner', 403);
    $m = metaCfg(); if (empty($m['token'])) fail('Connect Meta first');
    $c = ['at' => date('c'), 'errors' => []];
    if (!empty($m['pageId'])) {
      $p = graph('GET', $m['pageId'], ['fields' => 'name,followers_count,fan_count'], $m['token']); if (isset($p['error'])) $c['errors'][] = 'Page: ' . $p['error']; else $c['page'] = $p;
      $r = graph('GET', "{$m['pageId']}/posts", ['fields' => 'message,created_time,permalink_url,reactions.summary(true).limit(0),comments.summary(true).limit(0),shares', 'limit' => 8], $m['token']);
      if (isset($r['error'])) $c['errors'][] = 'Page posts: ' . $r['error']; else $c['fbPosts'] = array_map(fn($x) => ['text' => mb_substr($x['message'] ?? '', 0, 90), 'at' => $x['created_time'] ?? '', 'url' => $x['permalink_url'] ?? '', 'reactions' => $x['reactions']['summary']['total_count'] ?? 0, 'comments' => $x['comments']['summary']['total_count'] ?? 0, 'shares' => $x['shares']['count'] ?? 0], $r['data'] ?? []);
    }
    if (!empty($m['igId'])) {
      $p = graph('GET', $m['igId'], ['fields' => 'username,followers_count,media_count'], $m['token']); if (isset($p['error'])) $c['errors'][] = 'Instagram: ' . $p['error']; else $c['ig'] = $p;
      $r = graph('GET', "{$m['igId']}/media", ['fields' => 'caption,media_type,permalink,timestamp,like_count,comments_count', 'limit' => 8], $m['token']);
      if (isset($r['error'])) $c['errors'][] = 'Instagram posts: ' . $r['error']; else $c['igPosts'] = array_map(fn($x) => ['text' => mb_substr($x['caption'] ?? '', 0, 90), 'at' => $x['timestamp'] ?? '', 'url' => $x['permalink'] ?? '', 'type' => $x['media_type'] ?? '', 'likes' => $x['like_count'] ?? 0, 'comments' => $x['comments_count'] ?? 0], $r['data'] ?? []);
    }
    if (!empty($m['adAccount'])) {
      $tk = $m['adsToken'] ?? $m['token']; $ads = [];
      foreach (['last_7d' => '7 days', 'last_30d' => '30 days'] as $preset => $label) {
        $r = graph('GET', 'act_' . $m['adAccount'] . '/insights', ['date_preset' => $preset, 'fields' => 'spend,impressions,reach,clicks,ctr,actions,cost_per_action_type'], $tk);
        if (isset($r['error'])) { $c['errors'][] = "Ads $label: " . $r['error']; continue; }
        $d = $r['data'][0] ?? []; $res = 0; foreach ($d['actions'] ?? [] as $a) if (in_array($a['action_type'], ['onsite_conversion.messaging_conversation_started_7d', 'purchase', 'omni_purchase', 'lead'], true)) $res += (int)$a['value'];
        $ads[$preset] = ['label' => $label, 'spend' => (float)($d['spend'] ?? 0), 'reach' => (int)($d['reach'] ?? 0), 'impressions' => (int)($d['impressions'] ?? 0), 'clicks' => (int)($d['clicks'] ?? 0), 'ctr' => round((float)($d['ctr'] ?? 0), 2), 'results' => $res];
      }
      $r = graph('GET', 'act_' . $m['adAccount'] . '/insights', ['date_preset' => 'last_7d', 'level' => 'campaign', 'fields' => 'campaign_name,spend,reach,clicks,actions', 'limit' => 12], $tk);
      if (!isset($r['error'])) $c['campaigns'] = array_map(fn($x) => ['name' => $x['campaign_name'] ?? '', 'spend' => (float)($x['spend'] ?? 0), 'reach' => (int)($x['reach'] ?? 0), 'clicks' => (int)($x['clicks'] ?? 0)], $r['data'] ?? []);
      $c['ads'] = $ads;
    }
    tchange(function (&$t) use ($c) { $t['cache'] = $c; logline($t, 'ads', 'Meta results refreshed' . ($c['errors'] ? ' (' . count($c['errors']) . ' problems)' : '')); });
    if (preg_grep('/code 190/', $c['errors'] ?? [])) refreshTokenInfo(); // so the red "token expired" banner shows up
    out(publicState(team(), true));
  }

  case 'ads_list': { // every campaign, ad set and ad with its status and results
    if (!$owner) fail('Only the owner', 403);
    $m = metaCfg(); $tk = $m['adsToken'] ?? ($m['token'] ?? ''); if (!$tk || empty($m['adAccount'])) fail('Connect Meta and add the ad account number first (Meta setup tab)');
    $range = in_array($in['range'] ?? $_GET['range'] ?? '', ['today', 'yesterday', 'last_7d', 'last_30d', 'maximum'], true) ? ($in['range'] ?? $_GET['range']) : 'last_7d';
    $acc = 'act_' . $m['adAccount']; $err = [];
    $ins = "insights.date_preset($range){spend,reach,impressions,clicks,ctr,cpc,actions}";
    $shape = function ($x) {
      $d = $x['insights']['data'][0] ?? []; $res = 0; $chats = 0;
      foreach ($d['actions'] ?? [] as $a) { if (str_starts_with($a['action_type'], 'onsite_conversion.messaging_conversation_started')) $chats += (int)$a['value']; if (in_array($a['action_type'], ['purchase', 'omni_purchase', 'lead'], true)) $res += (int)$a['value']; }
      return ['id' => $x['id'], 'name' => $x['name'] ?? '', 'status' => $x['status'] ?? '', 'effective' => $x['effective_status'] ?? '', 'objective' => $x['objective'] ?? '', 'daily' => isset($x['daily_budget']) ? (int)$x['daily_budget'] / 100 : null, 'lifetime' => isset($x['lifetime_budget']) ? (int)$x['lifetime_budget'] / 100 : null,
        'parent' => $x['campaign_id'] ?? ($x['adset_id'] ?? null), 'spend' => (float)($d['spend'] ?? 0), 'reach' => (int)($d['reach'] ?? 0), 'impressions' => (int)($d['impressions'] ?? 0), 'clicks' => (int)($d['clicks'] ?? 0), 'ctr' => round((float)($d['ctr'] ?? 0), 2), 'cpc' => round((float)($d['cpc'] ?? 0), 2), 'chats' => $chats, 'results' => $res];
    };
    $get = function ($edge, $fields) use ($acc, $tk, &$err) { $r = graph('GET', "$acc/$edge", ['fields' => $fields, 'limit' => 100], $tk); if (isset($r['error'])) { $err[] = "$edge: " . $r['error']; return []; } return $r['data'] ?? []; };
    $acct = graph('GET', $acc, ['fields' => 'name,currency,account_status,amount_spent,balance'], $tk);
    $camp = array_map($shape, $get('campaigns', "name,status,effective_status,objective,daily_budget,lifetime_budget,$ins"));
    $sets = array_map($shape, $get('adsets', "name,status,effective_status,campaign_id,daily_budget,lifetime_budget,$ins"));
    $ads = array_map($shape, $get('ads', "name,status,effective_status,adset_id,$ins"));
    out(['account' => isset($acct['error']) ? ['error' => $acct['error']] : $acct, 'range' => $range, 'campaigns' => $camp, 'adsets' => $sets, 'ads' => $ads, 'errors' => $err, 'at' => date('c')]);
  }

  case 'ads_toggle': { // turn a campaign, ad set or ad on or off
    if (!$owner) fail('Only the owner', 403);
    $m = metaCfg(); $tk = $m['adsToken'] ?? ($m['token'] ?? ''); if (!$tk || empty($m['adAccount'])) fail('Connect Meta first');
    $id = (string)($in['id'] ?? ''); $st = $in['status'] ?? ''; if (!preg_match('/^\d{5,25}$/', $id) || !in_array($st, ['ACTIVE', 'PAUSED'], true)) fail('Bad request');
    $o = graph('GET', $id, ['fields' => 'account_id,name'], $tk); if (isset($o['error'])) fail($o['error']);
    if (($o['account_id'] ?? '') !== $m['adAccount']) fail('That is not in your ad account', 403);
    $r = graph('POST', $id, ['status' => $st], $tk); if (isset($r['error'])) fail($r['error']);
    tchange(function (&$t) use ($o, $st) { logline($t, 'ads', ($st === 'ACTIVE' ? 'Turned ON: ' : 'Turned OFF: ') . ($o['name'] ?? '')); });
    out(['ok' => true, 'id' => $id, 'status' => $st]);
  }

  case 'keys': { // new agent token and cron key; shown once
    if (!$owner) fail('Only the owner', 403);
    $kind = $in['kind'] ?? ''; if (!in_array($kind, ['token', 'cron'], true)) fail('Unknown key');
    $plain = bin2hex(random_bytes(24));
    change('team-auth', function (&$a) use ($kind, $plain) { $a[$kind] = $kind === 'token' ? hash('sha256', $plain) : $plain; });
    out(['key' => $plain, 'state' => publicState(team(), true)]);
  }
}
fail('Unknown request', 404);
