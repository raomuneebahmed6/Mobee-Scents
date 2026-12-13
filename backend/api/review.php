<?php
// GET  /api/review.php?id=perfume   approved reviews for one perfume (no id: newest four of all)
// POST /api/review.php              JSON {id,name,city,rating,text}; saved as "pending" until approved in review-admin.php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function fail($m, $c = 422) { http_response_code($c); echo json_encode(['error' => $m]); exit; }
$d = __DIR__ . '/../data/'; $file = $d . 'reviews.json';
$read = fn() => is_file($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $out = []; $id = $_GET['id'] ?? '';   // no id: the newest four across every perfume, for the home page
  foreach ($read() as $r) if ($r['status'] === 'approved' && ($id === '' || $r['product'] === $id))
    $out[] = ['name' => $r['name'], 'city' => $r['city'], 'rating' => $r['rating'], 'text' => $r['text'], 'date' => substr($r['created'], 0, 10), 'product' => $r['product']];
  $out = array_reverse($out); echo json_encode($id === '' ? array_slice($out, 0, 4) : $out); exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('POST only', 405);
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) fail('Bad request');
if (!empty($in['website'])) { echo '{"ok":true}'; exit; }   // hidden field only bots fill in
$clean = fn($k, $max) => mb_substr(trim(strip_tags(is_string($in[$k] ?? null) ? $in[$k] : '')), 0, $max);
$name = $clean('name', 40); $city = $clean('city', 40); $text = $clean('text', 600); $rating = (int)($in['rating'] ?? 0);
if ($rating < 1 || $rating > 5) fail('Please choose a star rating');
if (mb_strlen($name) < 2) fail('Please write your name');
if (mb_strlen($text) < 10) fail('Please write at least 10 characters');
$known = array_column(json_decode(file_get_contents($d . 'products.json'), true), 'id');
if (!in_array($in['id'] ?? '', $known, true)) fail('Unknown perfume');
$lock = fopen($d . 'reviews.lock', 'c'); flock($lock, LOCK_EX);
$all = $read(); $ip = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
$mine = array_filter($all, fn($r) => ($r['ip'] ?? '') === $ip && strtotime($r['created']) > time() - 3600);
$pending = array_filter($all, fn($r) => $r['status'] === 'pending');
if (count($mine) >= 3 || count($pending) >= 300) fail('Too many reviews just now, please try again later', 429);
$all[] = ['key' => bin2hex(random_bytes(6)), 'product' => $in['id'], 'name' => $name, 'city' => $city, 'rating' => $rating,
          'text' => $text, 'status' => 'pending', 'created' => date('c'), 'ip' => $ip];
if (file_put_contents($file, json_encode($all, JSON_PRETTY_PRINT)) === false) fail('Could not save, please try again', 500);
echo '{"ok":true}';
