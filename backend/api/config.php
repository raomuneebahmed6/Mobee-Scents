<?php
// GET /api/config.php -> {sale, boxes}
require __DIR__ . '/lib.php';
header('Access-Control-Allow-Origin: *');
out(['sale' => sale(), 'boxes' => boxes()]);
