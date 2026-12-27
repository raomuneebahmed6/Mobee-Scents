<?php
// Vendor bills, what each perfume costs to make, website and WhatsApp orders, the month's profit,
// and what the two partners (50/50) owe each other.
// Loaded by admin.php after the sign-in check. Everything lives in data/, which the web cannot open.
const COST_EMPTY = ['bills' => [], 'sales' => [], 'expenses' => [], 'transfers' => [], 'vendorpays' => [], 'settings' => ['courier' => 0, 'rate50' => 0, 'rate30' => 0, 'webTo' => '', 'vendorOpening' => 0, 'bottle50' => 250, 'bottle30' => 200]];
const PARTNERS = ['aman' => 'Amman', 'muneeb' => 'Muneeb'];
const METHODS = ['Easypaisa', 'JazzCash', 'Bank', 'Cash'];
const PARTS = ['oil', 'solution', 'bottle', 'other'];

function costData() { $d = array_merge(COST_EMPTY, read('costing', COST_EMPTY)); $d['settings'] += COST_EMPTY['settings']; return $d; }
function money($v) { return is_numeric($v) ? max(0, round((float)$v, 2)) : 0; }
function who($v) { return isset(PARTNERS[$v]) ? $v : ''; }
function day($v) { return preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$v) ? $v : ''; }

// what the owner saves (or the reader returns), made safe
function cleanBill($in, $ids) {
  $items = [];
  foreach (array_slice((array)($in['items'] ?? []), 0, 200) as $it) {
    $row = ['product' => in_array($it['product'] ?? '', $ids, true) ? $it['product'] : '', 'written' => clean($it['written'] ?? '', 120),
            'size' => max(0, min(1000, (int)($it['size'] ?? 0))), 'qty' => max(0, min(100000, (int)($it['qty'] ?? 0))),
            'oilMl' => money($it['oilMl'] ?? 0)]; // millilitres of oil in the whole line
    foreach (PARTS as $p) $row[$p] = money($it[$p] ?? 0);
    $items[] = $row;
  }
  $extra = [];
  foreach (['delivery', ...PARTS] as $p) $extra[$p] = money($in['extra'][$p] ?? 0);
  return ['vendor' => clean($in['vendor'] ?? '', 80), 'date' => day($in['date'] ?? ''), 'billNo' => clean($in['billNo'] ?? '', 40),
          'total' => money($in['total'] ?? 0), 'previous' => money($in['previous'] ?? 0),
          // what was handed over with this bill; empty means all of it
          'paid' => ($in['paid'] ?? '') === '' ? null : money($in['paid']), 'paidBy' => who($in['paidBy'] ?? ''), 'items' => $items, 'extra' => $extra, 'note' => clean($in['note'] ?? '', 500)];
}

// Cost of one bottle on each line: its own amounts, plus its share of the amounts written for the whole bill.
// Delivery and bottles are shared per bottle; oil, solution and other are shared by millilitres.
function lineCosts($b) {
  $units = 0; $ml = 0;
  foreach ($b['items'] as $i) { $units += $i['qty']; $ml += $i['qty'] * $i['size']; }
  $out = [];
  foreach ($b['items'] as $k => $i) {
    if ($i['qty'] < 1) continue;
    $total = 0; foreach (PARTS as $p) $total += $i[$p];
    $byUnit = $units ? $i['qty'] / $units : 0; $byMl = $ml ? $i['qty'] * $i['size'] / $ml : $byUnit;
    $total += ($b['extra']['delivery'] + $b['extra']['bottle']) * $byUnit + ($b['extra']['oil'] + $b['extra']['solution'] + $b['extra']['other']) * $byMl;
    $out[$k] = $total / $i['qty'];
  }
  return $out;
}

function billPaid($b) { return $b['paid'] ?? $b['total']; }

// What is still owed to the vendor: the balance from before the portal, plus confirmed bills, minus
// everything paid. $before limits it to what had happened before one bill.
function vendorOwed($d, $before = null) {
  $owed = $d['settings']['vendorOpening'] ?? 0;
  foreach ($d['bills'] as $b) {
    if ($b['status'] !== 'confirmed') continue;
    if ($before && ($b['id'] === $before['id'] || $b['date'] > $before['date'])) continue;
    $owed += $b['total'] - billPaid($b);
  }
  foreach ($d['vendorpays'] as $p) if (!$before || $p['date'] < $before['date']) $owed -= $p['amount'];
  return round($owed, 2);
}

// average cost of one bottle for every "perfume|size", from confirmed bills
function unitCosts($bills) {
  $sum = [];
  usort($bills, fn($a, $b) => strcmp($a['date'], $b['date']));
  foreach ($bills as $b) {
    if ($b['status'] !== 'confirmed') continue;
    foreach (lineCosts($b) as $k => $unit) {
      $i = $b['items'][$k]; if ($i['product'] === '') continue;
      $key = $i['product'] . '|' . $i['size'];
      $sum[$key] ??= ['cost' => 0, 'qty' => 0, 'last' => 0];
      $sum[$key]['cost'] += $unit * $i['qty']; $sum[$key]['qty'] += $i['qty']; $sum[$key]['last'] = round($unit, 2);
    }
  }
  foreach ($sum as &$s) $s['avg'] = round($s['cost'] / $s['qty'], 2);
  return $sum;
}

// The vendor's price of each perfume's oil, per millilitre, from the newest confirmed bill that says how much
// oil it was. Solution has no price of its own. A tester line's price includes its bottle, so it is only
// used when there is nothing better.
function oilRates($bills) {
  $out = [];
  usort($bills, fn($a, $b) => strcmp($a['date'], $b['date']));
  foreach ($bills as $b) {
    if ($b['status'] !== 'confirmed') continue;
    foreach ($b['items'] as $i) {
      if ($i['product'] === '' || empty($i['oilMl']) || !$i['oil']) continue;
      $tester = $i['size'] < 30;
      if ($tester && isset($out[$i['product']]) && !$out[$i['product']]['tester']) continue;
      $out[$i['product']] = ['rate' => round($i['oil'] / $i['oilMl'], 2), 'date' => $b['date'], 'tester' => $tester];
    }
  }
  return $out;
}

// the vendor's delivery charge spread over every bottle he has delivered
function deliveryEach($bills) {
  $money = 0; $units = 0;
  foreach ($bills as $b) if ($b['status'] === 'confirmed') { $money += $b['extra']['delivery']; $units += array_sum(array_column($b['items'], 'qty')); }
  return $units ? round($money / $units, 2) : 0;
}

// how much oil a bottle gets when the order does not say: it changes with the customer
function usualOil($product, $ml) {
  $by = [50 => ['luxury' => 25, 'premium' => 20, 'classic' => 15], 30 => ['luxury' => 15, 'premium' => 12, 'classic' => 9]];
  if (isset($by[$ml])) return $by[$ml][$product['tier'] ?? 'premium'] ?? $by[$ml]['premium'];
  return $ml / 2; // a 10 ml tester takes 5 ml
}

// what one sold bottle cost: its oil at the vendor's rate, the empty bottle and its share of delivery.
// Testers' bottles are inside the oil price. Without a rate, the average of the bills is used.
function bottleCost($d, $rates, $costs, $delivery, $product, $id, $ml, $oil = 0) {
  if (!isset($rates[$id])) return $costs["$id|$ml"]['avg'] ?? null;
  $bottle = $ml === 50 || $ml === 30 ? $d['settings']['bottle' . $ml] : 0;
  return round($rates[$id]['rate'] * ($oil ?: usualOil($product, $ml)) + $bottle + $delivery, 2);
}

// things on a bill the owner should look at before paying or saving
function billWarnings($b, $all, $settings, $names) {
  $w = [];
  $lines = array_sum($b['extra']);
  foreach ($b['items'] as $i) foreach (PARTS as $p) $lines += $i[$p];
  if (!$b['total']) $w[] = 'No total on this bill.';
  elseif (abs($lines - $b['total']) > 1) $w[] = 'The amounts add up to Rs. ' . number_format($lines) . ' but the bill says Rs. ' . number_format($b['total']) . '.';
  if (!$b['date']) $w[] = 'No date.';
  foreach ($all as $o) {
    if ($o['id'] === $b['id']) continue;
    if (($b['hash'] ?? '') !== '' && ($o['hash'] ?? '') === $b['hash']) { $w[] = 'This same picture was already uploaded.'; break; }
    if ($b['total'] && $o['total'] == $b['total'] && $o['date'] === $b['date']) { $w[] = 'Another bill has the same date and total: is it the same bill twice?'; break; }
  }
  $before = unitCosts(array_filter($all, fn($o) => $o['id'] !== $b['id'] && $o['date'] <= ($b['date'] ?: '9999')));
  $costs = lineCosts($b);
  $earlier = oilRates(array_filter($all, fn($o) => $o['id'] !== $b['id'] && $o['date'] <= ($b['date'] ?: '9999')));
  foreach ($b['items'] as $k => $i) {
    $name = $names[$i['product']] ?? $i['written'];
    if ($i['product'] === '') { $w[] = "\"{$i['written']}\": choose which perfume this is."; continue; }
    if ($i['qty'] < 1 || $i['size'] < 1) { $w[] = "$name: quantity or size is missing."; continue; }
    $was = $earlier[$i['product']] ?? null;
    if ($was && !empty($i['oilMl']) && $was['tester'] === ($i['size'] < 30) && $i['oil'] / $i['oilMl'] > $was['rate'] * 1.02)
      $w[] = "$name: oil is now Rs. " . number_format($i['oil'] / $i['oilMl'], 2) . ' per ml; on the bill of ' . $was['date'] . ' it was Rs. ' . number_format($was['rate'], 2) . '.';
    $old = $before[$i['product'] . '|' . $i['size']]['last'] ?? 0;
    if ($old && $costs[$k] > $old * 1.1) $w[] = "$name {$i['size']} ml now costs Rs. " . number_format($costs[$k]) . ' a bottle; last time it was Rs. ' . number_format($old) . '.';
    $rate = $settings['rate' . $i['size']] ?? 0;
    if ($rate && $costs[$k] > $rate + 1) $w[] = "$name {$i['size']} ml is Rs. " . number_format($costs[$k]) . ', above your agreed Rs. ' . number_format($rate) . '.';
  }
  return array_values(array_unique($w));
}

// money an order taken by hand has brought in so far
function received($s) { return array_sum(array_column($s['payments'], 'amount')); }

// the bottles of one website order line, as [perfume, ml] pairs
function parts($l) { return !empty($l['picks']) ? $l['picks'] : ($l['size'] ? [[$l['id'], $l['size']]] : []); }

// usual selling price of one bottle, only used to split an order's total over its perfumes
function listPrice($p, $ml) { return (float)($p[[50 => 'price', 30 => 'price30', 10 => 't10', 5 => 't5'][$ml] ?? 'price'] ?? 0) ?: 1; }

// profit and loss of one month ("2026-12"): sales, what those bottles cost, courier and other spending
function report($d, $orders, $month, $names, $products) {
  $costs = unitCosts($d['bills']); $rates = oilRates($d['bills']); $delivery = deliveryEach($d['bills']);
  $inMonth = fn($when) => $when && (new DateTime($when, new DateTimeZone('Asia/Karachi')))->setTimezone(new DateTimeZone('Asia/Karachi'))->format('Y-m') === $month;
  $rows = []; $missing = []; $r = ['website' => 0, 'manual' => 0, 'orders' => 0, 'cogs' => 0, 'courier' => 0, 'expenses' => 0, 'bought' => 0];
  $sold = function ($label, $qty, $revenue, $pairs) use (&$rows, &$missing, &$r, $d, $rates, $costs, $delivery, $names, $products) {
    $cost = 0; $known = (bool)$pairs;
    foreach ($pairs as $pair) {
      [$id, $ml] = $pair;
      $c = bottleCost($d, $rates, $costs, $delivery, $products[$id] ?? [], $id, (int)$ml, $pair[2] ?? 0);
      if ($c === null) { $known = false; $missing[($names[$id] ?? $id) . " $ml ml"] = true; } else $cost += $c * $qty;
    }
    if (!$pairs) $missing["$label (contents not recorded)"] = true;
    $rows[$label] ??= ['name' => $label, 'qty' => 0, 'revenue' => 0, 'cost' => 0, 'complete' => true];
    $rows[$label]['qty'] += $qty; $rows[$label]['revenue'] += $revenue; $rows[$label]['cost'] += $cost;
    if (!$known) $rows[$label]['complete'] = false;
    $r['cogs'] += $cost;
  };
  foreach ($orders as $o) {
    if (empty($o['paidAt']) || $o['status'] === 'cancelled' || !$inMonth($o['paidAt'])) continue;
    $r['website'] += $o['total']; $r['orders']++; $r['courier'] += $d['settings']['courier'];
    foreach ($o['items'] as $l) $sold($l['name'] . ($l['size'] ? " {$l['size']} ml" : ''), $l['qty'], $l['price'] * $l['qty'], parts($l));
  }
  foreach ($d['sales'] as $s) {
    if (!$inMonth($s['date'])) continue;
    $r['courier'] += $s['courier']; // a returned parcel still cost its courier
    if ($s['status'] === 'cancelled') continue;
    $r['manual'] += $s['total']; $r['orders']++;
    $weights = array_map(fn($i) => $i['qty'] * listPrice($products[$i['product']] ?? [], $i['size']), $s['items']);
    foreach ($s['items'] as $k => $i) $sold(($names[$i['product']] ?? $i['product']) . " {$i['size']} ml", $i['qty'], $s['total'] * $weights[$k] / array_sum($weights), [[$i['product'], $i['size'], $i['oilMl'] ?? 0]]);
  }
  foreach ($d['expenses'] as $e) if ($inMonth($e['date'])) $r['expenses'] += $e['amount'];
  foreach ($d['bills'] as $b) if ($b['status'] === 'confirmed' && $inMonth($b['date'])) $r['bought'] += $b['total'];
  $r['revenue'] = $r['website'] + $r['manual'];
  $r['profit'] = round($r['revenue'] - $r['cogs'] - $r['courier'] - $r['expenses']);
  usort($rows, fn($a, $b) => $b['revenue'] <=> $a['revenue']);
  return $r + ['rows' => array_values($rows), 'missing' => array_keys($missing)];
}

// The partners' money since the start: what each one received and paid out, and who owes whom
// so that both end up with the same amount (50/50).
function partners($d, $orders) {
  $p = []; foreach (array_keys(PARTNERS) as $k) $p[$k] = ['received' => 0, 'bills' => 0, 'expenses' => 0, 'courier' => 0, 'sent' => 0, 'got' => 0];
  $loose = ['website' => 0, 'bills' => 0];
  $web = $d['settings']['webTo'];
  foreach ($orders as $o) {
    if (empty($o['paidAt']) || $o['status'] === 'cancelled') continue;
    if ($web) { $p[$web]['received'] += $o['total']; $p[$web]['courier'] += $d['settings']['courier']; } else $loose['website'] += $o['total'];
  }
  foreach ($d['sales'] as $s) {
    foreach ($s['payments'] as $x) $p[$x['to']]['received'] += $x['amount'];
    $p[$s['by']]['courier'] += $s['courier'];
  }
  foreach ($d['bills'] as $b) {
    if ($b['status'] !== 'confirmed') continue;
    if (!empty($b['paidBy'])) $p[$b['paidBy']]['bills'] += billPaid($b); else $loose['bills'] += billPaid($b);
  }
  foreach ($d['vendorpays'] as $v) $p[$v['by']]['bills'] += $v['amount'];
  foreach ($d['expenses'] as $e) $p[$e['by']]['expenses'] += $e['amount'];
  foreach ($d['transfers'] as $t) { $p[$t['from']]['sent'] += $t['amount']; $p[$t['from'] === 'aman' ? 'muneeb' : 'aman']['got'] += $t['amount']; }
  foreach ($p as &$x) $x['holds'] = round($x['received'] - $x['bills'] - $x['expenses'] - $x['courier'] - $x['sent'] + $x['got']);
  unset($x);
  $half = round(($p['aman']['holds'] - $p['muneeb']['holds']) / 2);
  return ['each' => $p, 'loose' => $loose, 'from' => $half > 0 ? 'aman' : 'muneeb', 'owes' => abs($half)];
}

// bottles bought on bills minus bottles sold, ever: a shortfall means bills or stock are missing
function stock($d, $orders) {
  $s = [];
  foreach ($d['bills'] as $b) if ($b['status'] === 'confirmed') foreach ($b['items'] as $i) if ($i['product']) { $k = $i['product'] . '|' . $i['size']; $s[$k]['bought'] = ($s[$k]['bought'] ?? 0) + $i['qty']; }
  $out = function ($id, $ml, $q) use (&$s) { $s["$id|$ml"]['sold'] = ($s["$id|$ml"]['sold'] ?? 0) + $q; };
  foreach ($orders as $o) if (!empty($o['paidAt']) && $o['status'] !== 'cancelled') foreach ($o['items'] as $l) foreach (parts($l) as [$id, $ml]) $out($id, $ml, $l['qty']);
  foreach ($d['sales'] as $x) if ($x['status'] !== 'cancelled') foreach ($x['items'] as $i) $out($i['product'], $i['size'], $i['qty']);
  return $s;
}

// Reads photos or PDFs with Google's Gemini on its free tier. Handwriting can be misread, so the result is
// only a draft. Plain HTTPS: the site has no Composer packages and is deployed by copying files.
function askGemini($files, $prompt, $schema, $key, &$error) {
  $input = [];
  foreach ($files as [$path, $mime]) $input[] = ['type' => $mime === 'application/pdf' ? 'document' : 'image', 'data' => base64_encode(file_get_contents($path)), 'mime_type' => $mime];
  $input[] = ['type' => 'text', 'text' => $prompt];
  set_time_limit(240);
  $error = 'no answer';
  foreach (['gemini-3.8-flash', 'gemini-3.6-flash'] as $model) { // the second is used when the first is busy or gone
    $c = curl_init('https://generativelanguage.googleapis.com/v1beta/interactions');
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true, CURLOPT_TIMEOUT => 100,
      CURLOPT_POSTFIELDS => json_encode(['model' => $model, 'input' => $input, 'response_format' => ['type' => 'text', 'mime_type' => 'application/json', 'schema' => $schema]]),
      CURLOPT_HTTPHEADER => ['content-type: application/json', 'x-goog-api-key: ' . $key, 'api-revision: 2026-05-20']]);
    $raw = curl_exec($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE); curl_close($c);
    $d = json_decode((string)$raw, true);
    if ($code === 200 && is_array($d)) {
      $text = '';
      foreach (array_reverse($d['steps'] ?? []) as $step) { foreach ($step['content'] ?? [] as $block) $text .= $block['text'] ?? ''; if ($text !== '') break; }
      $read = json_decode($text, true);
      if (is_array($read)) return $read;
      $error = 'the answer was not complete';
      continue;
    }
    $error = clean($d['error']['message'] ?? $d[0]['error']['message'] ?? 'no answer from Google', 200); // Google may wrap errors in a list
    if ($code === 401 || $code === 403 || str_contains($error, 'API key')) { $error = 'the free key was not accepted'; break; }
  }
  return null;
}

// Only Google's free plan is used, so nothing can ever be charged; when it cannot answer, the owner types instead.
function askAI($files, $prompt, $schema) {
  $error = ''; $read = askGemini($files, $prompt, $schema, read('ai')['gemini'] ?? '', $error);
  if ($read !== null) return $read;
  fail("It could not be read now ($error). The free daily limit may be used up: try tomorrow or type it in.", 502);
}

function shape() {
  $obj = fn($p) => ['type' => 'object', 'properties' => $p, 'required' => array_keys($p)];
  return [$obj, ['type' => 'number'], ['type' => 'string'], ['type' => 'integer']];
}

function readBill($file, $mime, $names) {
  [$obj, $num, $str, $int] = shape();
  $schema = $obj(['vendor' => $str, 'date' => $str, 'billNo' => $str, 'total' => $num,
    'items' => ['type' => 'array', 'items' => $obj(['written' => $str, 'product' => $str, 'size' => $int, 'qty' => $int, 'oilMl' => $num, 'oil' => $num, 'solution' => $num, 'bottle' => $num, 'other' => $num])],
    'extra' => $obj(['delivery' => $num, 'oil' => $num, 'solution' => $num, 'bottle' => $num, 'other' => $num]), 'note' => $str]);
  $prompt = "This is a bill from the vendor who makes perfumes for Mobee Scents, a small shop in Pakistan. It may be handwritten or printed, in Urdu, Roman Urdu or English, and amounts are in Pakistani rupees. The owner uses what you read to work out the cost of each bottle and to check the vendor's arithmetic, so copy what is written and never correct or complete it.\n\n"
    . "items: one entry for each perfume on the bill. written is the name exactly as on the bill. product is the matching id from the list below, or empty if you are not sure. size is the bottle size in ml, qty the number of bottles. oilMl is the millilitres of oil for the whole line, often written in brackets after the name; a bracket of 25 ml means a 50 ml bottle and 5 ml means a 10 ml tester. oil, solution, bottle and other are the rupee amounts for that whole line (all its bottles). If the bill gives only one amount for a line, put it in other. If it gives a per-bottle rate, multiply by qty.\n"
    . "extra: amounts written once for the whole bill, such as delivery charges, or oil, solution or bottles not divided by perfume.\n"
    . "total: the bill's own written total, even if it does not add up. date: as YYYY-MM-DD, empty if none.\n"
    . "note: in Roman Urdu, say briefly what you could not read or were unsure about, or leave empty. Use 0 for an amount that is not written or cannot be read.\n\nPerfumes (id = name):\n" . perfumeList($names);
  return askAI([[$file, $mime]], $prompt, $schema);
}

function perfumeList($names) { return implode("\n", array_map(fn($id, $n) => "$id = $n", array_keys($names), $names)); }

// WhatsApp chat and payment screenshots, or typed text, turned into a draft order
function readOrder($files, $text, $names) {
  [$obj, $num, $str, $int] = shape();
  $schema = $obj(['customer' => $str, 'phone' => $str, 'address' => $str, 'date' => $str,
    'items' => ['type' => 'array', 'items' => $obj(['product' => $str, 'size' => $int, 'qty' => $int])],
    'total' => $num, 'courier' => $num, 'paid' => $num, 'method' => $str, 'note' => $str]);
  $prompt = "These are WhatsApp chat or payment screenshots, or typed notes, about one order for Mobee Scents, a perfume shop in Pakistan. They may be in Urdu, Roman Urdu or English. Read the order so the owner can check it and save it. Copy only what is there and guess nothing.\n\n"
    . "items: the perfumes ordered; product is the matching id from the list below, or empty if unsure; size in ml (50, 30, 10 or 5; 0 if not said); qty at least 1.\n"
    . "total: the price agreed for the whole order. paid: money a payment screenshot or the chat shows as actually sent, not merely promised. method: Easypaisa, JazzCash, Bank, Cash or empty. courier: courier charges the shop pays, if said. date: YYYY-MM-DD, empty if none.\n"
    . "note: in Roman Urdu, anything the owner should check, such as a perfume you could not match or a payment that is promised but not shown. Use 0 or empty for what is not there.\n\nPerfumes (id = name):\n" . perfumeList($names)
    . ($text !== '' ? "\n\nTyped notes:\n$text" : '');
  return askAI($files, $prompt, $schema);
}

// photos and PDFs sent with a form, checked before anything is done with them
function sentFiles($field) {
  $out = []; $f = $_FILES[$field] ?? null;
  foreach ((array)($f['tmp_name'] ?? []) as $k => $tmp) {
    if (((array)$f['error'])[$k] !== UPLOAD_ERR_OK || ((array)$f['size'])[$k] > 8 * 1024 * 1024) fail('A file did not arrive. Each must be under 8 MB.');
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp);
    $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'application/pdf' => 'pdf'][$mime] ?? null;
    if (!$ext) fail('Upload photos (JPG, PNG) or PDF only');
    $out[] = [$tmp, $mime, $ext];
  }
  if (count($out) > 6) fail('At most 6 files at once');
  return $out;
}

function costing($act, $in, $post) {
  $names = []; $byId = []; foreach (products(true) as $p) { $names[$p['id']] = $p['name']; $byId[$p['id']] = $p; }
  $ids = array_keys($names);
  $orders = read('orders');
  $find = function ($d, $id) { foreach ($d['bills'] as $b) if ($b['id'] === $id) return $b; fail('That bill is not there any more'); };

  $order = function ($d, $id) { foreach ($d['sales'] as $s) if ($s['id'] === $id) return $s; fail('That order is not there any more'); };
  if ($act === 'cost_file') { // an uploaded picture or PDF, for the signed-in owners only
    if (isset($_GET['order'])) {
      $b = $order(costData(), $_GET['order'])['files'][(int)($_GET['n'] ?? 0)] ?? [];
      $f = DATA . 'orderfiles/' . basename($b['file'] ?? '');
    } else {
      $b = $find(costData(), $_GET['id'] ?? '');
      $f = DATA . 'bills/' . basename($b['file'] ?? '');
    }
    if (empty($b['file']) || !is_file($f)) fail('No file', 404);
    header('Content-Type: ' . $b['mime']); header('X-Content-Type-Options: nosniff'); header('Cache-Control: private, max-age=86400');
    readfile($f); exit;
  }
  if ($act !== 'cost' && !$post) fail('POST only', 405);

  if ($act === 'cost_upload') { // keeps the file as a draft bill and, with a key, reads it
    $f = $_FILES['file'] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK || $f['size'] > 8 * 1024 * 1024) fail('The file did not arrive. It must be under 8 MB.');
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'application/pdf' => 'pdf'][$mime] ?? null;
    if (!$ext) fail('Upload a photo (JPG, PNG) or a PDF of the bill');
    if (!is_dir(DATA . 'bills')) mkdir(DATA . 'bills', 0700, true);
    $id = bin2hex(random_bytes(6)); $hash = hash_file('sha256', $f['tmp_name']);
    if (!move_uploaded_file($f['tmp_name'], DATA . "bills/$id.$ext")) fail('Could not save the file', 500);
    $bill = cleanBill([], $ids) + ['id' => $id, 'file' => "$id.$ext", 'mime' => $mime, 'hash' => $hash, 'status' => 'draft', 'added' => date('c')];
    $bill['paidBy'] = 'aman'; // Amman pays the vendor
    change('costing', function (&$d) use ($bill) { $d += COST_EMPTY; $d['bills'][] = $bill; }, COST_EMPTY);
    $act = 'cost_read'; $in = ['id' => $id];
  }
  if ($act === 'cost_read') {
    $b = $find(costData(), $in['id'] ?? ''); $key = !empty(read('ai')['gemini']);
    if ($key && !empty($b['file'])) {
      session_write_close();
      $read = cleanBill(readBill(DATA . 'bills/' . $b['file'], $b['mime'], $names), $ids);
      unset($read['paidBy']); // the bill does not say who of the partners paid
      change('costing', function (&$d) use ($b, $read) { foreach ($d['bills'] as &$x) if ($x['id'] === $b['id']) $x = array_merge($x, $read, ['status' => 'draft']); });
    }
    $in['open'] = $b['id'];
  }
  if ($act === 'cost_save') {
    $bill = cleanBill($in['bill'] ?? [], $ids); $id = clean($in['bill']['id'] ?? '', 20);
    if ($id === '') { $id = bin2hex(random_bytes(6)); $new = $bill + ['id' => $id, 'file' => '', 'mime' => '', 'hash' => '', 'added' => date('c')]; }
    else { $find(costData(), $id); $new = null; }
    $status = !empty($in['confirm']) ? 'confirmed' : 'draft';
    if ($status === 'confirmed') {
      if (!$bill['date']) fail('Put the bill date first');
      if (!$bill['items']) fail('Add at least one perfume line');
      foreach ($bill['items'] as $i) if (!$i['product'] || !$i['qty'] || !$i['size']) fail('Every line needs a perfume, a size and a quantity');
    }
    change('costing', function (&$d) use ($id, $bill, $new, $status) {
      $d += COST_EMPTY;
      if ($new) $d['bills'][] = $new + ['status' => $status];
      else foreach ($d['bills'] as &$x) if ($x['id'] === $id) $x = array_merge($x, $bill, ['status' => $status]);
    }, COST_EMPTY);
    $in['open'] = $status === 'draft' ? $id : '';
  }
  if ($act === 'cost_delete') {
    $kind = in_array($in['kind'] ?? '', ['bills', 'sales', 'expenses', 'transfers', 'vendorpays'], true) ? $in['kind'] : fail('Unknown');
    $gone = change('costing', function (&$d) use ($kind, $in) {
      $d += COST_EMPTY; $hit = null;
      foreach ($d[$kind] as $k => $x) if ($x['id'] === ($in['id'] ?? '')) { $hit = $x; unset($d[$kind][$k]); }
      $d[$kind] = array_values($d[$kind]); return $hit;
    }, COST_EMPTY);
    if ($kind === 'bills' && !empty($gone['file'])) @unlink(DATA . 'bills/' . basename($gone['file']));
    if ($kind === 'sales') foreach ($gone['files'] ?? [] as $f) @unlink(DATA . 'orderfiles/' . basename($f['file']));
  }
  $draft = null;
  if ($act === 'cost_scan') { // screenshots or text to a draft order; nothing is saved
    if (empty(read('ai')['gemini'])) fail('Add the free AI key in Hisab, Settings first');
    $files = sentFiles('files'); $text = clean($in['text'] ?? '', 4000);
    if (!$files && $text === '') fail('Choose a screenshot or type the order first');
    session_write_close();
    $draft = readOrder(array_map(fn($f) => [$f[0], $f[1]], $files), $text, $names);
  }
  if ($act === 'cost_order') { // add or change an order taken by hand, with its screenshots
    $o = json_decode((string)($in['order'] ?? ''), true) ?: [];
    $items = [];
    foreach (array_slice((array)($o['items'] ?? []), 0, 50) as $i) {
      if (!in_array($i['product'] ?? '', $ids, true) || !in_array((int)($i['size'] ?? 0), [5, 10, 30, 50], true)) fail('Choose the perfume and size on every line');
      $items[] = ['product' => $i['product'], 'size' => (int)$i['size'], 'qty' => max(1, min(1000, (int)($i['qty'] ?? 1))), 'oilMl' => min(100, money($i['oilMl'] ?? 0))];
    }
    $s = ['date' => day($o['date'] ?? ''), 'by' => who($o['by'] ?? ''), 'customer' => clean($o['customer'] ?? '', 80), 'phone' => clean($o['phone'] ?? '', 30),
          'address' => clean($o['address'] ?? '', 300), 'items' => $items, 'total' => money($o['total'] ?? 0), 'courier' => money($o['courier'] ?? 0),
          'status' => in_array($o['status'] ?? '', ['pending', 'sent', 'delivered', 'cancelled'], true) ? $o['status'] : 'pending', 'note' => clean($o['note'] ?? '', 1000)];
    if (!$s['by'] || !$s['date'] || !$items || !$s['total']) fail('Fill in the date, at least one perfume and the total');
    $files = sentFiles('files');
    $id = clean($o['id'] ?? '', 20); if ($id !== '') $order(costData(), $id);
    $kept = [];
    if ($files && !is_dir(DATA . 'orderfiles')) mkdir(DATA . 'orderfiles', 0700, true);
    foreach ($files as [$tmp, $mime, $ext]) {
      $name = bin2hex(random_bytes(8)) . ".$ext"; $hash = hash_file('sha256', $tmp);
      if (!move_uploaded_file($tmp, DATA . "orderfiles/$name")) fail('Could not save the file', 500);
      $kept[] = ['file' => $name, 'mime' => $mime, 'hash' => $hash];
    }
    $first = money($o['paidNow'] ?? 0);
    $pay = $first ? ['id' => bin2hex(random_bytes(4)), 'date' => $s['date'], 'amount' => $first, 'to' => who($o['paidTo'] ?? '') ?: 'aman', 'method' => in_array($o['method'] ?? '', METHODS, true) ? $o['method'] : ''] : null;
    change('costing', function (&$d) use ($id, $s, $kept, $pay) {
      $d += COST_EMPTY;
      if ($id === '') $d['sales'][] = $s + ['id' => bin2hex(random_bytes(6)), 'payments' => $pay ? [$pay] : [], 'files' => $kept, 'added' => date('c')];
      else foreach ($d['sales'] as &$x) if ($x['id'] === $id) { $x = array_merge($x, $s); $x['files'] = array_merge($x['files'], $kept); if ($pay) $x['payments'][] = $pay; }
    }, COST_EMPTY);
  }
  if ($act === 'cost_pay' || $act === 'cost_unpay') { // money received for an order, or an entry taken back
    $s = $order(costData(), $in['id'] ?? '');
    $pay = ['id' => bin2hex(random_bytes(4)), 'date' => day($in['date'] ?? ''), 'amount' => money($in['amount'] ?? 0), 'to' => who($in['to'] ?? ''), 'method' => in_array($in['method'] ?? '', METHODS, true) ? $in['method'] : ''];
    if ($act === 'cost_pay' && (!$pay['date'] || !$pay['amount'] || !$pay['to'])) fail('Fill in the date, amount and who received it');
    change('costing', function (&$d) use ($s, $act, $pay, $in) {
      foreach ($d['sales'] as &$x) if ($x['id'] === $s['id']) {
        if ($act === 'cost_pay') $x['payments'][] = $pay;
        else $x['payments'] = array_values(array_filter($x['payments'], fn($p) => $p['id'] !== ($in['payment'] ?? '')));
      }
    });
  }
  if ($act === 'cost_vendorpay') { // money paid to the vendor apart from a bill
    $v = ['id' => bin2hex(random_bytes(6)), 'date' => day($in['date'] ?? ''), 'amount' => money($in['amount'] ?? 0), 'by' => who($in['by'] ?? ''), 'note' => clean($in['note'] ?? '', 200)];
    if (!$v['date'] || !$v['amount'] || !$v['by']) fail('Fill in the date, amount and who paid');
    change('costing', function (&$d) use ($v) { $d += COST_EMPTY; $d['vendorpays'][] = $v; }, COST_EMPTY);
  }
  if ($act === 'cost_transfer') { // money one partner handed to the other
    $t = ['id' => bin2hex(random_bytes(6)), 'date' => day($in['date'] ?? ''), 'from' => who($in['from'] ?? ''), 'amount' => money($in['amount'] ?? 0), 'note' => clean($in['note'] ?? '', 200)];
    if (!$t['date'] || !$t['from'] || !$t['amount']) fail('Fill in the date, who paid and the amount');
    change('costing', function (&$d) use ($t) { $d += COST_EMPTY; $d['transfers'][] = $t; }, COST_EMPTY);
  }
  if ($act === 'cost_expense') {
    $e = ['id' => bin2hex(random_bytes(6)), 'date' => day($in['date'] ?? ''), 'label' => clean($in['label'] ?? '', 120), 'amount' => money($in['amount'] ?? 0), 'by' => who($in['by'] ?? '')];
    if (!$e['date'] || !$e['label'] || !$e['amount'] || !$e['by']) fail('Fill in the date, what it was, the amount and who paid');
    change('costing', function (&$d) use ($e) { $d += COST_EMPTY; $d['expenses'][] = $e; }, COST_EMPTY);
  }
  if ($act === 'cost_settings') {
    change('costing', function (&$d) use ($in) {
      $d += COST_EMPTY;
      foreach (['courier', 'rate50', 'rate30', 'vendorOpening', 'bottle50', 'bottle30'] as $k) if (isset($in[$k])) $d['settings'][$k] = money($in[$k]);
      if (isset($in['webTo'])) $d['settings']['webTo'] = who($in['webTo']);
    }, COST_EMPTY);
    $key = trim((string)($in['aiKey'] ?? ''));
    if ($key !== '') {
      if (!preg_match('/^[A-Za-z0-9_\-.]{30,250}$/', $key) || str_starts_with($key, 'sk-')) fail('That does not look like a Google AI Studio key');
      change('ai', function (&$a) use ($key) { $a = ['gemini' => $key]; });
    }
    if (!empty($in['removeKey'])) change('ai', function (&$a) { $a = []; });
  }

  // the answer to every action is the fresh picture
  $d = costData();
  $month = preg_match('/^\d{4}-\d{2}$/', $in['month'] ?? ($_GET['month'] ?? '')) ? ($in['month'] ?? $_GET['month']) : (new DateTime('now', new DateTimeZone('Asia/Karachi')))->format('Y-m');
  $bills = array_map(function ($b) use ($d, $names) {
    $w = billWarnings($b, $d['bills'], $d['settings'], $names);
    $was = vendorOwed($d, $b);
    if (!empty($b['previous']) && abs($b['previous'] - $was) > 1) $w[] = 'The bill says Rs. ' . number_format($b['previous']) . ' was still owed from before, but the portal makes it Rs. ' . number_format($was) . '.';
    return $b + ['warnings' => $w];
  }, $d['bills']);
  usort($bills, fn($a, $b) => strcmp($b['added'], $a['added']));
  $inMonth = fn($x) => str_starts_with($x['date'], $month);
  $newest = fn($list) => array_reverse(array_values(array_filter($list, $inMonth)));
  // every order taken by hand, newest first, with what is still to be received
  $sales = array_map(function ($s) { $s['paid'] = received($s); $s['due'] = $s['status'] === 'cancelled' ? 0 : max(0, $s['total'] - $s['paid']); return $s; }, $d['sales']);
  usort($sales, fn($a, $b) => strcmp($b['date'] . $b['added'], $a['date'] . $a['added']));
  $unpaid = [];
  foreach ($orders as $o) if (empty($o['paidAt']) && $o['status'] !== 'cancelled') $unpaid[] = ['id' => $o['id'], 'date' => substr($o['created'], 0, 10), 'customer' => $o['customer']['name'] ?? '', 'phone' => $o['customer']['phone'] ?? '', 'total' => $o['total']];
  out(['bills' => $bills, 'costs' => (object)unitCosts($d['bills']), 'stock' => (object)stock($d, $orders), 'month' => $month, 'report' => report($d, $orders, $month, $names, $byId),
       'partners' => partners($d, $orders), 'vendorOwed' => vendorOwed($d), 'rates' => (object)oilRates($d['bills']), 'delivery' => deliveryEach($d['bills']), 'vendorPays' => array_reverse($d['vendorpays']), 'sales' => $sales, 'webUnpaid' => $unpaid, 'expenses' => $newest($d['expenses']), 'transfers' => array_reverse($d['transfers']),
       'settings' => $d['settings'], 'hasKey' => !empty(read('ai')['gemini']), 'open' => $in['open'] ?? '', 'draft' => $draft]);
}
