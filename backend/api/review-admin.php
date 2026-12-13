<?php
// Owner's page to approve or delete reviews. Off until the owner creates data/admin-key.txt
// (their own password, at least 8 characters) in the hosting file manager.
header('X-Robots-Tag: noindex'); header('Cache-Control: no-store');
$d = __DIR__ . '/../data/'; $file = $d . 'reviews.json';
$key = is_file($d . 'admin-key.txt') ? trim(file_get_contents($d . 'admin-key.txt')) : '';
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$pass = is_string($_POST['pass'] ?? null) ? $_POST['pass'] : '';
$ok = strlen($key) >= 8 && $pass !== '' && hash_equals($key, $pass);
if ($pass !== '' && !$ok) sleep(2);
$lock = $ok ? fopen($d . 'reviews.lock', 'c') : null; if ($lock) flock($lock, LOCK_EX);
$all = $ok && is_file($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
if ($ok && isset($_POST['do'], $_POST['item'])) {
  foreach ($all as $i => $r) if ($r['key'] === $_POST['item']) {
    if ($_POST['do'] === 'approve') $all[$i]['status'] = 'approved';
    if ($_POST['do'] === 'delete') unset($all[$i]);
  }
  $all = array_values($all); file_put_contents($file, json_encode($all, JSON_PRETTY_PRINT));
}
?><!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Reviews</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:640px;margin:30px auto;padding:0 16px}article{border:1px solid #ddd;border-radius:12px;padding:14px;margin:12px 0}button,input{font:inherit;padding:9px 16px;border-radius:30px;border:1px solid #000;background:#fff}button.y{background:#000;color:#fff}form{display:flex;gap:8px;flex-wrap:wrap}</style>
<h1>Mobee reviews</h1>
<?php if ($key === '' || strlen($key) < 8): ?><p>Not switched on yet. In the Hostinger file manager, create the file <b>data/admin-key.txt</b> and write your own password in it (8 characters or more).</p>
<?php elseif (!$ok): ?><form method="post"><input type="password" name="pass" placeholder="Password" required autofocus><button class="y">Open</button></form><?php if ($pass !== '') echo '<p>Wrong password.</p>'; ?>
<?php else: usort($all, fn($a, $b) => [$a['status'] !== 'pending', $b['created']] <=> [$b['status'] !== 'pending', $a['created']]); if (!$all) echo '<p>No reviews yet.</p>';
foreach ($all as $r): ?><article><b><?= $h($r['name']) ?></b> <?= $h($r['city']) ?> · <?= str_repeat('★', (int)$r['rating']) ?><br><small><?= $h($r['product']) ?> · <?= $h(substr($r['created'], 0, 10)) ?> · <?= $h($r['status']) ?></small><p><?= nl2br($h($r['text'])) ?></p>
<form method="post"><input type="hidden" name="pass" value="<?= $h($pass) ?>"><input type="hidden" name="item" value="<?= $h($r['key']) ?>"><?php if ($r['status'] === 'pending'): ?><button class="y" name="do" value="approve">Approve</button><?php endif ?><button name="do" value="delete">Delete</button></form></article>
<?php endforeach; endif ?>
