<?php
// GET /api/products.php[?id=slug]  — flat-file catalogue (swap for MySQL later)
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
$items = json_decode(file_get_contents(__DIR__ . '/../data/products.json'), true) ?: [];
if (isset($_GET['id'])) {
  foreach ($items as $p) if ($p['id'] === $_GET['id']) { echo json_encode($p); exit; }
  http_response_code(404); echo json_encode(['error' => 'Not found']); exit;
}
echo json_encode($items);
