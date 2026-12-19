<?php
// Shared by the shop API and the admin panel. Everything the owner changes is kept in data/*.json files
// that are not in git, so a new deploy never overwrites them.
const DATA = __DIR__ . '/../data/';

function out($v, $code = 200) { http_response_code($code); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json_encode($v, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE); exit; }
function fail($m, $code = 422) { out(['error' => $m], $code); }
function body() { $in = json_decode(file_get_contents('php://input'), true); return is_array($in) ? $in : []; }
function clean($v, $max = 200) { return mb_substr(trim(strip_tags(is_scalar($v) ? (string)$v : '')), 0, $max); }

function read($name, $def = []) { $f = DATA . $name . '.json'; if (!is_file($f)) return $def; $v = json_decode(file_get_contents($f), true); return is_array($v) ? $v : $def; }
// read, change and save under one lock, so two orders at once cannot lose each other
function change($name, callable $fn, $def = []) {
  $lock = fopen(DATA . $name . '.lock', 'c'); flock($lock, LOCK_EX);
  // a damaged file is left alone for a person to look at, never silently replaced with an empty one
  if (is_file(DATA . $name . '.json') && !is_array(json_decode(file_get_contents(DATA . $name . '.json'), true))) fail('The saved data file is damaged: ' . $name, 500);
  $v = read($name, $def); $r = $fn($v);
  $tmp = DATA . $name . '.tmp';
  if (file_put_contents($tmp, json_encode($v, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) === false || !rename($tmp, DATA . $name . '.json')) fail('Could not save, please try again', 500);
  flock($lock, LOCK_UN); return $r;
}

// the catalogue with the owner's edits on top
function products($withHidden = false) {
  $edit = read('catalog')['products'] ?? []; $list = [];
  foreach (read('products') as $p) { $p = array_merge($p, $edit[$p['id']] ?? []); if ($withHidden || empty($p['hidden'])) $list[] = $p; }
  return $list;
}
function boxes() {
  $edit = read('catalog')['boxes'] ?? [];
  return array_map(fn($b) => array_merge($b, $edit[$b['id']] ?? []), read('boxes'));
}
function sale() { return read('catalog')['sale'] ?? read('sale', ['active' => false, 'percent' => 0, 'label' => '']); }

// ids that are safe to show to every visitor (the Conversions API token is not one of them)
function publicTags() { $s = read('settings'); unset($s['metaCapiToken'], $s['metaTestCode']); return (object)array_filter($s); }

// 03xx..., +92 3xx... -> 923xxxxxxxxx
function intl($phone) { $d = preg_replace('/\D/', '', $phone); if (str_starts_with($d, '00')) $d = substr($d, 2); if (str_starts_with($d, '0')) $d = '92' . substr($d, 1); return $d; }

// tell Meta about a paid order from the server (only when the owner has added a Conversions API token)
function metaPurchase($o) {
  $s = read('settings');
  if (empty($s['metaPixel']) || empty($s['metaCapiToken']) || !function_exists('curl_init')) return false;
  $data = ['data' => [[ 'event_name' => 'Purchase', 'event_time' => time(), 'event_id' => $o['id'], 'action_source' => 'website',
    'event_source_url' => 'https://mobeescents.com/cart',
    'user_data' => ['ph' => [hash('sha256', intl($o['customer']['phone'] ?? ''))], 'ct' => [hash('sha256', strtolower(preg_replace('/\s/', '', $o['customer']['city'] ?? '')))], 'country' => [hash('sha256', 'pk')]],
    'custom_data' => ['currency' => 'PKR', 'value' => $o['total']] ]]];
  if (!empty($s['metaTestCode'])) $data['test_event_code'] = $s['metaTestCode'];
  $c = curl_init('https://graph.facebook.com/v21.0/' . rawurlencode($s['metaPixel']) . '/events');
  curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($data), CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 6,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Authorization: Bearer ' . $s['metaCapiToken']]]);
  curl_exec($c); $ok = curl_getinfo($c, CURLINFO_HTTP_CODE) === 200; curl_close($c);
  return $ok;
}

// email to the owner; the address is set in the portal's Meta setup page
function mailOwner($subject, $body) {
  $to = read('team-meta')['notifyEmail'] ?? 'mobeescents@gmail.com'; if (!filter_var($to, FILTER_VALIDATE_EMAIL)) return false;
  return @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, "From: Mobee Scents <noreply@mobeescents.com>\r\nContent-Type: text/plain; charset=UTF-8\r\nMIME-Version: 1.0");
}
