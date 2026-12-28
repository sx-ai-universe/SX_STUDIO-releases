<?php
// Reviews that visitors write on the website. A new one waits until the owner allows it (pro/reviews.html); only allowed ones are shown.
// "Verified" is given by this file alone, when the writer's real SX Pro key is checked with the public key: nobody can switch it on by hand.
// "known" is the owner's own tick for people they know (another colour, only the word "Verified"). It never says that somebody bought, and it is kept apart from "verified".
// The words the owner changes are marked as changed, and what the visitor wrote is kept beside them. Everything lies outside the website's folder.
const OWNER = 'c7afda453646fa5e6c9cded3155366f7fc39935823a21a6d8fb521d511f535ca';     // SHA-256 of the owner's long random code; the code itself is only in the owner's folder
const FIELDS = ['id', 'name', 'job', 'stars', 'text', 'at', 'verified', 'known', 'photo', 'edited'];
$dir = dirname(rtrim($_SERVER['DOCUMENT_ROOT'], '/')) . '/sx-pro/review-photos';
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $f = preg_match('/^[a-f0-9]{16}$/', (string) ($_GET['photo'] ?? '')) ? "$dir/{$_GET['photo']}.jpg" : '';
    if (!$f || !is_file($f)) { http_response_code(404); exit; }
    header('Content-Type: image/jpeg'); header('X-Content-Type-Options: nosniff'); header('Cache-Control: public, max-age=3600'); readfile($f); exit;
}
define('SX_LIB', 1);
require __DIR__ . '/seen.php';       // out(), store(), Ed, $in, $text, $real
$no = fn(string $why) => out(400, ['ok' => false, 'why' => $why]);
$line = fn(string $s, int $most): string => mb_substr(trim((string) preg_replace('/[\x00-\x1f\x7f<>\s]+/u', ' ', $s)), 0, $most);
$words = fn(string $s): string => mb_substr(trim((string) preg_replace(['/[<>\x00-\x08\x0b-\x1f\x7f]+/u', '/\s*\n\s*/u'], ['', "\n"], $s)), 0, 500);

if ($text('do') === 'list') {
    $all = array_values(array_filter(store(null, 'reviews'), fn($r) => $r['state'] === 'shown'));
    usort($all, fn($a, $b) => $b['at'] <=> $a['at']);
    out(200, ['ok' => true, 'count' => count($all), 'list' => array_map(fn($r) => array_intersect_key($r, array_flip(FIELDS)), array_slice($all, 0, 60))]);
}
if ($text('do') === 'add') {
    if ($text('site') !== '') out(200, ['ok' => true]);      // a field that people do not see: only robots fill it
    $name = $line($text('name'), 40); $job = $line($text('job'), 40); $say = $words($text('text')); $stars = (int) ($in['stars'] ?? 0);
    if (mb_strlen($name) < 2) $no('name');
    if ($stars < 1 || $stars > 5) $no('stars');
    if (mb_strlen($say) < 10) $no('text');
    if (preg_match('~https?:|www\.|\.com\b~i', "$name $job $say")) $no('link');
    $key = trim($text('key')); $kid = '';
    if ($key !== '') {
        $raw = str_starts_with($key, 'SXPRO-') ? (string) base64_decode(strtr(substr($key, 6), '-_', '+/')) : '';
        if (strlen($raw) !== 78 || !$real(substr($raw, 14), substr($raw, 0, 14))) $no('key');
        $kid = substr(hash('sha256', $key), 0, 24);
    }
    $id = bin2hex(random_bytes(8)); $jpg = '';
    if ($text('photo') !== '') {
        $jpg = (string) base64_decode((string) preg_replace('~^data:image/jpeg;base64,~', '', $text('photo')), true);
        $size = strlen($jpg) > 100 && strlen($jpg) < 90000 ? @getimagesizefromstring($jpg) : false;
        if (!$size || $size[2] !== IMAGETYPE_JPEG || $size[0] !== $size[1] || $size[0] > 320) $no('photo');
        if (function_exists('imagecreatefromstring') && ($im = @imagecreatefromstring($jpg))) { ob_start(); imagejpeg($im, null, 86); $jpg = (string) ob_get_clean(); }
    }
    $ip = trim(explode(',', (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? ''))[0]); $why = '';
    store(function (array $r) use ($ip, &$why) {              // no address is kept: only a hash that is thrown away the next day
        if (($r['day'] ?? '') !== date('Y-m-d')) $r = ['day' => date('Y-m-d'), 'salt' => bin2hex(random_bytes(16)), 'n' => []];
        $h = hash('sha256', $r['salt'] . $ip); $n = $r['n'][$h] ?? 0;
        if ($n >= 4 || array_sum($r['n']) >= 150) $why = 'many'; else $r['n'][$h] = $n + 1;
        return $r;
    }, 'review-rate');
    if ($why) out(429, ['ok' => false, 'why' => $why]);
    if ($jpg !== '' && ((!is_dir($dir) && !@mkdir($dir, 0700, true)) || file_put_contents("$dir/$id.jpg", $jpg) === false)) out(500, ['ok' => false, 'why' => 'file']);
    store(function (array $all) use ($id, $name, $job, $say, $stars, $kid, $jpg, &$why) {
        if ($kid !== '' && array_filter($all, fn($r) => $r['key'] === $kid)) { $why = 'used'; return $all; }
        if (count(array_filter($all, fn($r) => $r['state'] === 'new')) >= 500) { $why = 'many'; return $all; }
        $all[$id] = ['id' => $id, 'name' => $name, 'job' => $job, 'stars' => $stars, 'text' => $say, 'at' => time(), 'verified' => $kid !== '', 'known' => false, 'photo' => $jpg !== '', 'edited' => false, 'key' => $kid, 'state' => 'new'];
        return $all;
    }, 'reviews');
    if ($why) { @unlink("$dir/$id.jpg"); $no($why); }
    out(200, ['ok' => true]);
}
if ($text('do') === 'owner') {
    if (!hash_equals(OWNER, hash('sha256', $text('code')))) out(403, ['ok' => false]);
    $id = $text('id'); $act = $text('act');
    if ($act !== '') store(function (array $all) use ($id, $act, $text, $line, $words, $dir) {
        if (!isset($all[$id])) return $all;
        if ($act === 'show') $all[$id]['state'] = 'shown';
        if ($act === 'hide') $all[$id]['state'] = 'hidden';
        if ($act === 'known') $all[$id]['known'] = !$all[$id]['verified'] && empty($all[$id]['known']);
        if ($act === 'photo') { @unlink("$dir/$id.jpg"); $all[$id]['photo'] = false; }
        if ($act === 'edit') {
            $new = ['name' => $line($text('name'), 40), 'job' => $line($text('job'), 40), 'text' => $words($text('text'))];
            if (mb_strlen($new['name']) >= 2 && mb_strlen($new['text']) >= 2) {
                $first = $all[$id]['first'] ?? array_intersect_key($all[$id], $new);
                $all[$id] = array_merge($all[$id], $new, ['first' => $first, 'edited' => $new['text'] !== $first['text'] || $new['name'] !== $first['name'] || $new['job'] !== $first['job']]);
            }
        }
        if ($act === 'delete') { @unlink("$dir/$id.jpg"); unset($all[$id]); }
        return $all;
    }, 'reviews');
    $all = array_values(store(null, 'reviews')); usort($all, fn($a, $b) => $b['at'] <=> $a['at']);
    out(200, ['ok' => true, 'list' => array_map(fn($r) => array_diff_key($r, ['key' => 1]), $all)]);
}
$no('do');
