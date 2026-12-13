<?php
// POST /api/order.php  JSON {name,phone,address,city,pincode,items:[{id,size,qty}]}
// Prices are always recomputed here (list price, tester prices, boxes, sale) — never trusted from the browser.
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"error":"POST only"}'; exit; }
function fail($m) { http_response_code(422); echo json_encode(['error' => $m]); exit; }
$in = json_decode(file_get_contents('php://input'), true) ?: [];
$need = ['name','phone','address','city','pincode'];
foreach ($need as $k) if (empty(trim($in[$k] ?? ''))) fail("Missing $k");
if (!preg_match('/^[0-9+\- ]{10,15}$/', $in['phone'])) fail('Invalid phone');
$d = __DIR__ . '/../data/';
$catalog = []; foreach (json_decode(file_get_contents($d.'products.json'), true) as $p) $catalog[$p['id']] = $p;
$boxes = []; foreach (json_decode(file_get_contents($d.'boxes.json'), true) as $b) $boxes[$b['id']] = $b;
$sale = json_decode(file_get_contents($d.'sale.json'), true) ?: ['active' => false];
$pct = !empty($sale['active']) ? (float)$sale['percent'] : 0;
$disc = fn($n) => (int)round($n * (100 - $pct) / 100);
$total = 0; $lines = [];
foreach (($in['items'] ?? []) as $it) {
  $id = $it['id'] ?? ''; $q = max(1, min(10, (int)($it['qty'] ?? 1))); $size = (int)($it['size'] ?? 0);
  if (isset($boxes[$id])) {
    // a tester pack: the customer must name exactly the right number of different perfumes
    $b = $boxes[$id]; $picks = array_values(array_unique(array_filter((array)($it['picks'] ?? []), fn($x) => is_string($x) && isset($catalog[$x]))));
    if (count($picks) !== $b['count']) fail('Choose ' . $b['count'] . ' perfumes for ' . $b['name']);
    $list = $b['price']; $size = 0; $name = $b['name'] . ': ' . implode(', ', array_map(fn($x) => $catalog[$x]['name'], $picks));
  }
  elseif (isset($catalog[$id]) && in_array($size, [5,10,30,50], true)) {
    $p = $catalog[$id]; $list = [5=>$p['t5'],10=>$p['t10'],30=>$p['price30'],50=>$p['price']][$size]; $name = $p['name'];
  } else continue;
  $price = $disc($list); $total += $price * $q;
  $lines[] = ['id'=>$id,'name'=>$name,'size'=>$size,'qty'=>$q,'listPrice'=>$list,'price'=>$price];
}
if (!$lines) fail('Cart empty');
$order = ['id'=>'MS'.date('ymd').strtoupper(substr(bin2hex(random_bytes(3)),0,5)),'created'=>date('c'),'status'=>'placed','payment'=>'ADVANCE','currency'=>'PKR','customer'=>[],'items'=>$lines,'total'=>$total,'sale'=>$pct];
foreach ($need as $k) $order['customer'][$k] = strip_tags(trim($in[$k]));
$file = $d.'orders.json';
$all = is_file($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
$all[] = $order; file_put_contents($file, json_encode($all, JSON_PRETTY_PRINT), LOCK_EX);
echo json_encode(['ok'=>true,'orderId'=>$order['id'],'total'=>$total]);
