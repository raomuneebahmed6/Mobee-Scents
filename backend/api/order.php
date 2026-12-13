<?php
// POST /api/order.php  JSON {name,phone,address,city,pincode,items:[{id,qty}]}
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"error":"POST only"}'; exit; }
$in = json_decode(file_get_contents('php://input'), true);
$need = ['name','phone','address','city','pincode'];
foreach ($need as $k) if (empty(trim($in[$k] ?? ''))) { http_response_code(422); echo json_encode(['error'=>"Missing $k"]); exit; }
if (!preg_match('/^[0-9+\- ]{10,15}$/', $in['phone'])) { http_response_code(422); echo json_encode(['error'=>'Invalid phone']); exit; }
$catalog = []; foreach (json_decode(file_get_contents(__DIR__.'/../data/products.json'), true) as $p) $catalog[$p['id']] = $p;
$total = 0; $lines = [];
foreach (($in['items'] ?? []) as $it) {   // price is recomputed server-side, never trusted from client
  $p = $catalog[$it['id'] ?? ''] ?? null; $q = max(1, min(10, (int)($it['qty'] ?? 1)));
  if (!$p) continue; $size = ((int)($it['size'] ?? 50)) === 30 ? 30 : 50; $price = $size === 30 ? $p['price30'] : $p['price']; $total += $price * $q; $lines[] = ['id'=>$p['id'],'name'=>$p['name'],'size'=>$size,'qty'=>$q,'price'=>$price];
}
if (!$lines) { http_response_code(422); echo json_encode(['error'=>'Cart empty']); exit; }
$order = ['id'=>'NA'.date('ymd').strtoupper(substr(bin2hex(random_bytes(3)),0,5)),'created'=>date('c'),'status'=>'placed','payment'=>'COD','currency'=>'PKR',
  'customer'=>[],
  'items'=>$lines,'total'=>$total];
foreach ($need as $k) $order['customer'][$k] = strip_tags(trim($in[$k]));
$file = __DIR__.'/../data/orders.json';
$all = is_file($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
$all[] = $order; file_put_contents($file, json_encode($all, JSON_PRETTY_PRINT), LOCK_EX);
echo json_encode(['ok'=>true,'orderId'=>$order['id'],'total'=>$total]);
