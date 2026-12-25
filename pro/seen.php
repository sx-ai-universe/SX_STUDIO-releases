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
$real = fn(string $sig, string $msg): bool => strlen($sig) === 64 && Ed::verify($sig, $msg, hex2bin(PUB));
/** Ed25519 (RFC 8032) with GMP: this hosting has no sodium. The same steps as engine/sx_engine/pro/ed25519.py. */
final class Ed {
    private static \GMP $p, $d, $root;
    private static function m(\GMP $x): \GMP { return gmp_mod($x, self::$p); }
    private static function int(string $b): \GMP { return gmp_import($b, 1, GMP_LSW_FIRST); }
    private static function add(array $a, array $b): array {
        $q = self::m(($a[1] - $a[0]) * ($b[1] - $b[0])); $r = self::m(($a[1] + $a[0]) * ($b[1] + $b[0]));
        $s = self::m(2 * $a[3] * $b[3] * self::$d); $t = self::m(2 * $a[2] * $b[2]);
        $e = $r - $q; $f = $t - $s; $g = $t + $s; $h = $r + $q;
        return [self::m($e * $f), self::m($g * $h), self::m($f * $g), self::m($e * $h)];
    }
    private static function mul(\GMP $n, array $a): array {
        $out = [gmp_init(0), gmp_init(1), gmp_init(1), gmp_init(0)];
        for ($i = 0, $bits = strlen(gmp_strval($n, 2)); $i < $bits; $i++) {
            if (gmp_testbit($n, $i)) $out = self::add($out, $a);
            $a = self::add($a, $a);
        }
        return $out;
    }
    private static function unpack(string $b): ?array {
        $sign = ord($b[31]) >> 7; $b[31] = chr(ord($b[31]) & 127); $y = self::int($b); $p = self::$p;
        if ($y >= $p) return null;
        $x2 = self::m(($y * $y - 1) * gmp_powm(self::m(self::$d * $y * $y + 1), $p - 2, $p));
        if ($x2 == 0) return $sign ? null : [gmp_init(0), $y, gmp_init(1), gmp_init(0)];
        $x = gmp_powm($x2, gmp_div_q($p + 3, 8), $p);
        if (self::m($x * $x - $x2) != 0) $x = self::m($x * self::$root);
        if (self::m($x * $x - $x2) != 0) return null;
        if ((int) gmp_testbit($x, 0) !== $sign) $x = $p - $x;
        return [$x, $y, gmp_init(1), self::m($x * $y)];
    }
    public static function verify(string $sig, string $msg, string $pub): bool {
        self::$p = $p = gmp_pow(2, 255) - 19;
        self::$d = self::m(gmp_init(-121665) * gmp_powm(121666, $p - 2, $p));
        self::$root = gmp_powm(2, gmp_div_q($p - 1, 4), $p);
        $l = gmp_pow(2, 252) + gmp_init('27742317777372353535851937790883648493');
        $g = self::unpack("\x58" . str_repeat("\x66", 31)); $a = self::unpack($pub); $r = self::unpack(substr($sig, 0, 32)); $s = self::int(substr($sig, 32));
        if (!$g || !$a || !$r || $s >= $l) return false;
        $k = gmp_mod(self::int(hash('sha512', substr($sig, 0, 32) . $pub . $msg, true)), $l);
        $x = self::mul($s, $g); $y = self::add($r, self::mul($k, $a));
        return self::m($x[0] * $y[2] - $y[0] * $x[2]) == 0 && self::m($x[1] * $y[2] - $y[1] * $x[2]) == 0;
    }
}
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

if (defined('SX_LIB')) return;      // reviews.php uses only the parts above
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
