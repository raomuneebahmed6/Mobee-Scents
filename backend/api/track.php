<?php
// POST /api/track.php {id, phone}: the customer's view of one order. Both must match.
require __DIR__ . '/lib.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('POST only', 405);
$in = body(); $id = strtoupper(clean($in['id'] ?? '', 20)); $phone = intl(clean($in['phone'] ?? '', 20));
$ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'track');
$tries = change('limits', function (&$l) use ($ip) {
  $now = time(); foreach ($l as $k => $v) if ($v['t'] < $now - 900) unset($l[$k]);
  $l[$ip] = ['t' => $l[$ip]['t'] ?? $now, 'n' => ($l[$ip]['n'] ?? 0) + 1]; return $l[$ip]['n'];
});
if ($tries > 30) fail('Too many checks just now, please try again later', 429);
foreach (read('orders') as $o) if ($o['id'] === $id && intl($o['customer']['phone'] ?? '') === $phone)
  out(['id' => $o['id'], 'status' => $o['status'] === 'placed' ? 'new' : $o['status'], 'total' => $o['total'], 'courier' => $o['courier'] ?? '', 'tracking' => $o['tracking'] ?? '']);
fail('No order found with that number and phone', 404);
