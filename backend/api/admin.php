<?php
// The admin panel's API. Sign in with the password from data/admin-key.txt (written by the owner in the
// hosting file manager) or the one set later in the panel.
require __DIR__ . '/lib.php';
header('X-Robots-Tag: noindex');

$https = !empty($_SERVER['HTTPS']) || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
session_name('mobee_admin');
session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => $https, 'path' => '/']);
session_start();

$act = $_GET['a'] ?? '';
$post = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
$in = $post && !str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/') ? body() : $_POST;
$hash = read('admin')['hash'] ?? '';
$key = is_file(DATA . 'admin-key.txt') ? trim(file_get_contents(DATA . 'admin-key.txt')) : '';
$ready = $hash !== '' || strlen($key) >= 8;
$authed = !empty($_SESSION['ok']) && $_SESSION['ok'] === md5($hash . $key);

if ($act === 'me') out(['ready' => $ready, 'user' => $authed, 'csrf' => $authed ? $_SESSION['csrf'] : '']);

if ($act === 'login' && $post) {
  if (!$ready) fail('The admin password is not set yet', 403);
  $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'login');
  // five wrong tries lock that visitor out for 15 minutes
  $tries = change('logins', function (&$l) use ($ip) {
    foreach ($l as $k => $v) if ($v['t'] < time() - 900) unset($l[$k]);
    $l[$ip] = ['t' => time(), 'n' => ($l[$ip]['n'] ?? 0) + 1]; return $l[$ip]['n'];
  });
  if ($tries > 5) fail('Too many wrong tries. Wait 15 minutes.', 429);
  $pass = is_string($in['password'] ?? null) ? $in['password'] : '';
  if (!($hash !== '' ? password_verify($pass, $hash) : hash_equals($key, $pass))) { sleep(1); fail('Wrong password', 403); }
  change('logins', function (&$l) use ($ip) { unset($l[$ip]); });
  session_regenerate_id(true); $_SESSION['ok'] = md5($hash . $key); $_SESSION['csrf'] = bin2hex(random_bytes(16));
  out(['ok' => true, 'csrf' => $_SESSION['csrf']]);
}

if (!$authed) fail('Please sign in', 401);
if ($post && !hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF'] ?? '')) fail('Session expired, reload the page', 403);

$root = realpath(__DIR__ . '/..');
$statuses = ['new', 'paid', 'packed', 'shipped', 'delivered', 'cancelled'];
$orders = fn() => array_reverse(array_map(function ($o) { if ($o['status'] === 'placed') $o['status'] = 'new'; return $o; }, read('orders')));
if (str_starts_with($act, 'cost')) { require __DIR__ . '/costing.php'; costing($act, $in, $post); }
if (str_starts_with($act, 'gsc')) { require __DIR__ . '/search.php'; search($act, $in, $post); }
$reviews = fn() => array_reverse(array_map(function ($r) { unset($r['ip']); return $r; }, read('reviews')));

// every picture on the site, and which ones the owner has replaced
function pictures($root) {
  $list = []; $base = $root . '/img';
  if (!is_dir($base)) return $list;
  foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base, FilesystemIterator::SKIP_DOTS)) as $f) {
    if (!preg_match('/\.(webp|png)$/i', $f->getFilename())) continue;
    $p = 'img/' . str_replace('\\', '/', substr($f->getPathname(), strlen($base) + 1));
    $over = $root . '/uploads/override/' . $p;
    $list[] = ['path' => $p, 'changed' => is_file($over) ? filemtime($over) : 0];
  }
  usort($list, fn($a, $b) => strcmp($a['path'], $b['path']));
  return $list;
}
function picturePath($root, $p) {
  if (!is_string($p) || !preg_match('#^img/([a-z0-9\-]+/){0,3}[a-zA-Z0-9\-_.]+\.(webp|png)$#', $p) || str_contains($p, '..') || !is_file("$root/$p")) fail('Unknown picture');
  return $p;
}

switch ($act) {
  case 'logout': $_SESSION = []; session_destroy(); out(['ok' => true]);

  case 'all':
    $settings = read('settings'); $token = !empty($settings['metaCapiToken']); unset($settings['metaCapiToken']);
    $stats = [];
    foreach (read('stats') as $day => $d) { $d['visitors'] = count($d['who'] ?? []); unset($d['who']); $stats[$day] = $d; }
    out(['orders' => $orders(), 'reviews' => $reviews(), 'products' => products(true), 'boxes' => boxes(), 'sale' => sale(),
         'content' => (object)read('site'), 'settings' => (object)$settings, 'hasCapiToken' => $token, 'orderEmail' => read('team-meta')['notifyEmail'] ?? '', 'stats' => (object)$stats]);

  case 'orders': session_write_close(); out(['orders' => $orders()]);

  case 'order':
    $id = clean($in['id'] ?? '', 20); $sent = false; $paid = null;
    change('orders', function (&$all) use ($in, $id, $statuses, &$paid) {
      foreach ($all as $i => $o) if ($o['id'] === $id) {
        if (!empty($in['delete'])) { array_splice($all, $i, 1); return; }
        if (in_array($in['status'] ?? '', $statuses, true)) $all[$i]['status'] = $in['status'];
        foreach (['courier' => 40, 'tracking' => 60, 'payref' => 60, 'note' => 500] as $k => $max) if (isset($in[$k])) $all[$i][$k] = clean($in[$k], $max);
        // first time it is marked paid (or further), count the sale
        if (in_array($all[$i]['status'], ['paid', 'packed', 'shipped', 'delivered'], true) && empty($all[$i]['paidAt'])) { $all[$i]['paidAt'] = date('c'); $paid = $all[$i]; }
        return;
      }
      fail('Order not found', 404);
    });
    if ($paid) $sent = metaPurchase($paid);
    out(['orders' => $orders(), 'metaSent' => $sent]);

  case 'review':
    change('reviews', function (&$all) use ($in) {
      if (($in['do'] ?? '') === 'add') {
        $name = clean($in['name'] ?? '', 40); $text = clean($in['text'] ?? '', 600); $rating = (int)($in['rating'] ?? 0);
        if (mb_strlen($name) < 2 || mb_strlen($text) < 5 || $rating < 1 || $rating > 5) fail('Fill in the name, the stars and the words');
        if (!in_array($in['product'] ?? '', array_column(products(true), 'id'), true)) fail('Choose the perfume');
        $all[] = ['key' => bin2hex(random_bytes(6)), 'product' => $in['product'], 'name' => $name, 'city' => clean($in['city'] ?? '', 40), 'rating' => $rating, 'text' => $text, 'status' => 'approved', 'created' => date('c'), 'source' => 'owner'];
        return;
      }
      foreach ($all as $i => $r) if ($r['key'] === ($in['key'] ?? '')) {
        if ($in['do'] === 'edit') {
          $name = clean($in['name'] ?? '', 40); $text = clean($in['text'] ?? '', 600); $rating = (int)($in['rating'] ?? 0);
          if (mb_strlen($name) < 2 || mb_strlen($text) < 5 || $rating < 1 || $rating > 5) fail('Fill in the name, the stars and the words');
          if (!in_array($in['product'] ?? '', array_column(products(true), 'id'), true)) fail('Choose the perfume');
          $all[$i] = array_merge($r, ['name' => $name, 'city' => clean($in['city'] ?? '', 40), 'product' => $in['product'], 'rating' => $rating, 'text' => $text, 'edited' => date('c')]);
        }
        if ($in['do'] === 'approve') $all[$i]['status'] = 'approved';
        if ($in['do'] === 'hide') $all[$i]['status'] = 'pending';
        if ($in['do'] === 'delete') array_splice($all, $i, 1);
        return;
      }
    });
    out(['reviews' => $reviews()]);

  case 'catalog':
    $known = array_column(read('products'), 'id'); $knownBox = array_column(read('boxes'), 'id');
    change('catalog', function (&$c) use ($in, $known, $knownBox) {
      if (isset($in['product']) && in_array($in['product'], $known, true)) {
        if (!empty($in['reset'])) { unset($c['products'][$in['product']]); return; }
        $f = (array)($in['fields'] ?? []); $e = [];
        foreach (['name' => 60, 'tagline' => 120, 'story' => 800, 'wear' => 400, 'badge' => 40, 'family' => 20, 'gender' => 10] as $k => $max) if (isset($f[$k])) $e[$k] = clean($f[$k], $max);
        foreach (['price', 'price30', 't5', 't10'] as $k) if (isset($f[$k])) { if ((int)$f[$k] < 1) fail('Prices must be above zero'); $e[$k] = (int)$f[$k]; }
        foreach (['top', 'heart', 'base'] as $k) if (isset($f[$k])) $e[$k] = array_values(array_filter(array_map(fn($x) => clean($x, 40), (array)$f[$k])));
        $e['hidden'] = !empty($f['hidden']);
        $c['products'][$in['product']] = $e;
      }
      if (isset($in['sale'])) $c['sale'] = ['active' => !empty($in['sale']['active']), 'percent' => max(0, min(90, (int)($in['sale']['percent'] ?? 0))), 'label' => clean($in['sale']['label'] ?? '', 40)];
      if (isset($in['box']) && in_array($in['box'], $knownBox, true) && (int)($in['price'] ?? 0) > 0) $c['boxes'][$in['box']] = ['price' => (int)$in['price']];
    });
    out(['products' => products(true), 'boxes' => boxes(), 'sale' => sale()]);

  case 'content':
    $section = clean($in['section'] ?? '', 30);
    if (!preg_match('/^[a-zA-Z]{2,30}$/', $section)) fail('Unknown section');
    if (strlen(json_encode($in['value'] ?? null)) > 200000) fail('That is too much text for one section');
    change('site', function (&$s) use ($in, $section) {
      if (!empty($in['reset'])) unset($s[$section]);
      elseif (is_array($in['value'] ?? null)) $s[$section] = $in['value'];
    });
    out(['content' => (object)read('site')]);

  case 'settings':
    $rules = ['metaPixel' => '/^\d{8,20}$/', 'metaCapiToken' => '/^[A-Za-z0-9_\-]{20,500}$/', 'metaTestCode' => '/^[A-Za-z0-9]{3,30}$/', 'ga4' => '/^G-[A-Z0-9]{6,14}$/',
      'gtm' => '/^GTM-[A-Z0-9]{4,10}$/', 'googleAds' => '/^AW-\d{6,14}$/', 'googleAdsLabel' => '/^[A-Za-z0-9_\-]{5,40}$/', 'tiktok' => '/^[A-Z0-9]{15,30}$/', 'clarity' => '/^[a-z0-9]{6,20}$/'];
    change('settings', function (&$s) use ($in, $rules) {
      foreach ($rules as $k => $re) {
        if (!array_key_exists($k, $in)) continue;
        $v = trim((string)$in[$k]);
        if ($v === '') unset($s[$k]); elseif (preg_match($re, $v)) $s[$k] = $v; else fail("That does not look like a correct value for $k");
      }
    });
    // Google and Meta verify a domain by a small file at the root of the site
    $file = trim((string)($in['verifyFile'] ?? ''));
    if ($file !== '') {
      if (preg_match('/^google[0-9a-f]{16}\.html$/', $file)) $text = "google-site-verification: $file";
      elseif (preg_match('/^([a-z0-9]{30})\.html$/', $file, $m)) $text = $m[1];
      else fail('Write the file name exactly as Google or Meta shows it, ending in .html');
      file_put_contents("$root/$file", $text);
    }
    $s = read('settings'); $token = !empty($s['metaCapiToken']); unset($s['metaCapiToken']);
    out(['settings' => (object)$s, 'hasCapiToken' => $token]);

  case 'pictures': out(['pictures' => pictures($root)]);

  case 'picture':
    $p = picturePath($root, $in['path'] ?? null); $to = "$root/uploads/override/$p";
    if (!empty($in['restore'])) { if (is_file($to)) unlink($to); out(['pictures' => pictures($root)]); }
    if (empty($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) fail('The upload did not arrive. Try a smaller picture.');
    if ($_FILES['file']['size'] > 8 * 1024 * 1024) fail('Picture is over 8 MB');
    if (!function_exists('imagecreatefromstring')) fail('The server cannot process pictures', 500);
    $info = @getimagesize($_FILES['file']['tmp_name']);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true) || $info[0] * $info[1] > 30000000) fail('Upload a JPG, PNG or WebP picture');
    $im = imagecreatefromstring(file_get_contents($_FILES['file']['tmp_name']));
    if (!$im) fail('That picture could not be read');
    // same shape as the picture it replaces, cropped from the middle, so layouts stay as they are
    [$w, $h] = getimagesize("$root/$p");
    $scale = max($w / $info[0], $h / $info[1]); $cw = $w / $scale; $ch = $h / $scale;
    $new = imagecreatetruecolor($w, $h); imagealphablending($new, false); imagesavealpha($new, true);
    imagecopyresampled($new, $im, 0, 0, (int)(($info[0] - $cw) / 2), (int)(($info[1] - $ch) / 2), $w, $h, (int)$cw, (int)$ch);
    if (!is_dir(dirname($to))) mkdir(dirname($to), 0755, true);
    if (!is_file("$root/uploads/.htaccess")) file_put_contents("$root/uploads/.htaccess", "Options -Indexes\n<FilesMatch \"\\.(php|phtml|phar)$\">\nRequire all denied\n</FilesMatch>\n");
    $ok = str_ends_with($p, '.png') ? imagepng($new, $to) : imagewebp($new, $to, 86);
    if (!$ok) fail('Could not save the picture', 500);
    out(['pictures' => pictures($root)]);

  case 'password':
    $pass = is_string($in['password'] ?? null) ? $in['password'] : '';
    if (strlen($pass) < 10) fail('Use 10 characters or more');
    $new = password_hash($pass, PASSWORD_DEFAULT);
    change('admin', function (&$a) use ($new) { $a['hash'] = $new; });
    $_SESSION['ok'] = md5($new . $key);
    out(['ok' => true]);
}
fail('Unknown request', 404);
