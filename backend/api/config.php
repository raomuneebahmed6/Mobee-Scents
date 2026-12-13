<?php
// GET /api/config.php -> {sale, boxes}. Edit backend/data/sale.json to change or switch off the sale.
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
$d = __DIR__ . '/../data/';
echo json_encode(['sale' => json_decode(file_get_contents($d . 'sale.json'), true), 'boxes' => json_decode(file_get_contents($d . 'boxes.json'), true)]);
