<?php
// POST /api/hit.php: our own visitor count for the admin dashboard. No cookies, no addresses are kept.
require __DIR__ . '/lib.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('POST only', 405);
$in = body(); $ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
if (preg_match('/bot|crawl|spider|headless|preview/i', $ua)) out(['ok' => true]);
$who = substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $ua . date('Y-m-d')), 0, 12);
$path = is_string($in['p'] ?? null) && preg_match('#^/[a-z0-9\-/]{0,80}$#', $in['p']) ? $in['p'] : '';
$ref = preg_replace('/^www\./', '', (string)parse_url(is_string($in['r'] ?? null) ? $in['r'] : '', PHP_URL_HOST));
$event = in_array($in['e'] ?? '', ['cart', 'checkout', 'order'], true) ? $in['e'] : '';
change('stats', function (&$s) use ($who, $path, $ref, $event) {
  $day = date('Y-m-d'); $d = $s[$day] ?? ['views' => 0, 'who' => [], 'pages' => [], 'refs' => [], 'cart' => 0, 'checkout' => 0, 'order' => 0];
  if ($event) $d[$event]++;
  elseif ($path !== '') {
    $d['views']++;
    if (count($d['who']) < 5000) $d['who'][$who] = 1;
    if (isset($d['pages'][$path]) || count($d['pages']) < 100) $d['pages'][$path] = ($d['pages'][$path] ?? 0) + 1;
    if ($ref !== '' && $ref !== 'mobeescents.com' && preg_match('/^[a-z0-9.\-]{1,60}$/i', $ref) && (isset($d['refs'][$ref]) || count($d['refs']) < 40)) $d['refs'][$ref] = ($d['refs'][$ref] ?? 0) + 1;
  }
  $s[$day] = $d; ksort($s); $s = array_slice($s, -90, null, true);
});
out(['ok' => true]);
