<?php
// SX Pro: on which PC a key was switched on, or tried, and which PCs the owner has turned off. Nobody can write here without a real key, and only the owner's
// key maker can read it (both are checked with the public key below; there is no password or secret in this file).
// The list is kept outside the website's folder, so it cannot be opened in a browser.
const PUB = 'aa2bf1962159120813544fa42f3d4884c65c5f1546df3dc0f7d6648f1212eb42';
const MOST = 20000, PER_KEY = 40;
header('Content-Type: application/json'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');
function out(int $code, array $d): void { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, ['ok' => false]);
$in = json_decode((string) file_get_contents('php://input', false, null, 0, 400000), true);
if (!is_array($in)) out(400, ['ok' => false]);
$text = fn(string $k): string => is_string($in[$k] ?? null) ? $in[$k] : '';
$real = fn(string $sig, string $msg): bool => strlen($sig) === 64 && sodium_crypto_sign_verify_detached($sig, $msg, hex2bin(PUB));
function code(string $b): string {
    $bits = ''; foreach (str_split($b) as $c) $bits .= str_pad(decbin(ord($c)), 8, '0', STR_PAD_LEFT);
    $s = ''; foreach (str_split($bits, 5) as $x) $s .= 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[bindec($x)];
    return substr($s, 0, 4) . '-' . substr($s, 4);
}
/** Reads the list, lets $change alter it, and writes it back; one request at a time. */
function store(?callable $change, string $file = 'seen'): array {
    $d = dirname(rtrim($_SERVER['DOCUMENT_ROOT'], '/')) . '/sx-pro';
    if (!is_dir($d) && !@mkdir($d, 0700, true)) out(500, ['ok' => false, 'why' => 'folder']);
    $h = @fopen("$d/$file.json", 'c+'); if (!$h || !flock($h, LOCK_EX)) out(500, ['ok' => false, 'why' => 'file']);
    $all = json_decode((string) stream_get_contents($h), true) ?: [];
    if ($change) {
        $all = $change($all);
        $new = json_encode($all, JSON_UNESCAPED_UNICODE);
        if ($new !== false) { rewind($h); ftruncate($h, 0); fwrite($h, $new); fflush($h); }
    }
    flock($h, LOCK_UN); fclose($h);
    return $all;
}

if ($text('do') === 'can') out(200, ['ok' => true, 'can' => array_map('extension_loaded', ['sodium', 'gmp', 'bcmath', 'mbstring'])]);
if ($text('do') === 'state') out(200, ['ok' => true, 'list' => store(null, 'off')['list'] ?? null]);
if ($text('do') === 'off') {        // only the owner can sign this list, and an older one never replaces a newer one
    $l = json_decode($text('list'), true); $body = is_array($l) && is_string($l['body'] ?? null) ? $l['body'] : '';
    if (!$real((string) @hex2bin((string) ($l['sig'] ?? '')), 'SX-PRO-OFF|' . $body)) out(403, ['ok' => false]);
    $made = (int) (json_decode($body, true)['made'] ?? 0); $took = false;
    store(function (array $o) use ($text, $made, &$took) {
        if ($made < ($o['made'] ?? 0)) return $o;
        $took = true; return ['made' => $made, 'list' => $text('list')];
    }, 'off');
    out($took ? 200 : 409, ['ok' => $took]);
}
if ($text('do') === 'list') {
    $at = (int) ($in['at'] ?? 0);
    if (abs(time() - $at) > 3600) out(403, ['ok' => false, 'why' => 'clock']);
    if (!$real((string) @hex2bin($text('sig')), "SX-PRO-SEEN|$at")) out(403, ['ok' => false]);
    out(200, ['ok' => true, 'seen' => array_values(store(null))]);
}
if ($text('do') === 'forget') {     // the owner takes one PC out of the list
    $at = (int) ($in['at'] ?? 0); $pc = $text('pc');
    if (abs(time() - $at) > 3600 || !$real((string) @hex2bin($text('sig')), "SX-PRO-FORGET|$at|$pc")) out(403, ['ok' => false]);
    store(fn(array $all): array => array_filter($all, fn($r) => $r['pc'] !== $pc));
    out(200, ['ok' => true]);
}
if ($text('do') === 'seen') {
    $key = $text('key'); $pc = $text('pc');
    $raw = str_starts_with($key, 'SXPRO-') ? (string) base64_decode(strtr(substr($key, 6), '-_', '+/')) : '';
    $body = substr($raw, 0, 14);
    if (strlen($raw) !== 78 || !$real(substr($raw, 14), $body) || !preg_match('/^[A-Z2-7]{4}-[A-Z2-7]{4}$/', $pc)) out(400, ['ok' => false]);
    $device = mb_substr(trim((string) preg_replace('/[\x00-\x1f<>]+/u', ' ', $text('device'))), 0, 100);
    $k = substr(hash('sha256', $key), 0, 24); $now = time();
    store(function (array $all) use ($k, $body, $pc, $device, $now) {
        $id = "$k $pc";
        if (!isset($all[$id]) && (count($all) >= MOST || count(array_filter(array_keys($all), fn($x) => str_starts_with($x, $k))) >= PER_KEY)) return $all;
        $o = $all[$id] ?? ['key' => $k, 'for' => code(substr($body, 1, 5)), 'pc' => $pc, 'first' => $now, 'times' => 0];
        $all[$id] = array_merge($o, ['device' => $device, 'last' => $now, 'times' => $o['times'] + 1]);
        return $all;
    });
    out(200, ['ok' => true]);
}
out(400, ['ok' => false]);
