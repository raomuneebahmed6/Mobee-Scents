<?php
// GET /api/products.php[?id=slug]: the catalogue with the owner's edits
require __DIR__ . '/lib.php';
header('Access-Control-Allow-Origin: *');
if (isset($_GET['id'])) {
  foreach (products() as $p) if ($p['id'] === $_GET['id']) out($p);
  fail('Not found', 404);
}
out(products());
