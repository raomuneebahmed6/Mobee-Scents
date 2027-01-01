<?php
// POST /api/order.php  JSON {name,phone,address,city,pincode,method,items:[{id,size,qty,picks}]}
// Prices are always recomputed here (list price, tester prices, packs, sale), never trusted from the browser.
require __DIR__ . '/lib.php';
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('POST only', 405);
$in = body();
$need = ['name','phone','address','city','pincode'];
$customer = [];
foreach ($need as $k) { $customer[$k] = clean($in[$k] ?? '', 200); if ($customer[$k] === '') fail("Missing $k"); }
if (!preg_match('/^[0-9+\- ]{10,15}$/', $customer['phone'])) fail('Invalid phone');
$catalog = []; foreach (products() as $p) $catalog[$p['id']] = $p;
$boxes = []; foreach (boxes() as $b) $boxes[$b['id']] = $b;
$sale = sale(); $pct = !empty($sale['active']) ? (float)$sale['percent'] : 0;
$disc = fn($n) => (int)round($n * (100 - $pct) / 100);
$total = 0; $lines = [];
foreach (array_slice((array)($in['items'] ?? []), 0, 40) as $it) {
  $id = is_string($it['id'] ?? null) ? $it['id'] : ''; $q = max(1, min(10, (int)($it['qty'] ?? 1))); $size = (int)($it['size'] ?? 0);
  if (isset($boxes[$id])) {
    // a tester pack: the customer must name exactly the right number of different perfumes
    $b = $boxes[$id]; $picks = array_values(array_unique(array_filter((array)($it['picks'] ?? []), fn($x) => is_string($x) && isset($catalog[$x]))));
    if (count($picks) !== $b['count']) fail('Choose ' . $b['count'] . ' perfumes for ' . $b['name']);
    $list = $b['price']; if (isset($b['sizes'])) $list = min($list, array_sum(array_map(fn($x, $ml) => (int)$catalog[$x][$ml === 30 ? 'price30' : 't10'], $picks, $b['sizes']))); $size = 0; $name = $b['name'] . ': ' . implode(', ', array_map(fn($x, $i) => $catalog[$x]['name'] . (isset($b['sizes'][$i]) ? ' (' . $b['sizes'][$i] . ' ml)' : ''), $picks, array_keys($picks)));
  }
  elseif (isset($catalog[$id]) && in_array($size, [5,10,30,50], true)) {
    $p = $catalog[$id]; $list = [5=>$p['t5'],10=>$p['t10'],30=>$p['price30'],50=>$p['price']][$size]; $name = $p['name'];
  } else continue;
  // the bottles inside a pack, kept with the order so their cost can be counted later
  $inside = isset($boxes[$id]) ? array_map(fn($x, $ml) => [$x, $ml], $picks, array_slice(isset($boxes[$id]['sizes']) ? $boxes[$id]['sizes'] : array_fill(0, count($picks), (int)($boxes[$id]['size'] ?? 0)), 0, count($picks))) : [];
  $price = $disc($list); $total += $price * $q;
  $lines[] = ['id'=>$id,'name'=>$name,'size'=>$size,'qty'=>$q,'listPrice'=>$list,'price'=>$price] + ($inside ? ['picks'=>$inside] : []);
}
if (!$lines) fail('Cart empty');
$shipping = 350; // one delivery fee for all Pakistan, the same as the cart shows
$total += $shipping;
$method = in_array($in['method'] ?? '', ['Easypaisa','JazzCash'], true) ? $in['method'] : 'Advance';
$order = ['id'=>'MS'.date('ymd').strtoupper(substr(bin2hex(random_bytes(3)),0,5)),'created'=>date('c'),'status'=>'new','payment'=>$method,'currency'=>'PKR','customer'=>$customer,'items'=>$lines,'total'=>$total,'shipping'=>$shipping,'sale'=>$pct];
change('orders', function (&$all) use ($order) { $all[] = $order; });
// tell the owner; at most 30 emails an hour, so a flood of fake orders cannot flood the inbox
if (change('mailrate', function (&$m) { $m = array_values(array_filter($m, fn($t) => $t > time() - 3600)); if (count($m) >= 30) return false; $m[] = time(); return true; })) {
  $items = implode("\n", array_map(fn($l) => $l['qty'] . ' x ' . $l['name'] . ($l['size'] ? ' ' . $l['size'] . ' ml' : '') . ' = Rs. ' . number_format($l['price'] * $l['qty']), $lines));
  mailOwner('New order ' . $order['id'] . ': Rs. ' . number_format($total) . ', ' . $customer['city'],
    "New order on mobeescents.com\n\n$items\nDelivery: Rs. $shipping\nTotal: Rs. " . number_format($total) . "\nPays by: $method\n\nName: {$customer['name']}\nPhone: {$customer['phone']}\nAddress: {$customer['address']}, {$customer['city']} {$customer['pincode']}\n\nOpen it: https://mobeescents.com/admin#orders/{$order['id']}\n");
}
out(['ok'=>true,'orderId'=>$order['id'],'total'=>$total]);
