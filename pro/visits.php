<?php
// How many people come to the website: only numbers for each day. No name, no address and nothing that follows a person from one day to the next is kept:
// the visitor's browser makes a new random number every day, and this file forgets those numbers when the day is over. Only the owner can read the numbers (pro/visits.html).
const OWNER = 'c7afda453646fa5e6c9cded3155366f7fc39935823a21a6d8fb521d511f535ca';     // the same as in reviews.php
const FROM = ['facebook', 'youtube', 'google', 'other', 'direct'], GET = ['win' => 'w', 'mac' => 'm', 'android' => 'a', 'phone' => 'p'];
const HERE = 130, A_DAY = 50000, ONE_PLACE = 600;     // seconds that somebody counts as "here now"; most visitors in a day; most from one address (a phone company puts many people behind one)
define('SX_LIB', 1);
require __DIR__ . '/seen.php';       // out(), store(), $in, $text
date_default_timezone_set('Asia/Dhaka');
$today = date('Y-m-d'); $now = time(); $do = $text('do');

if ($do === 'owner') {
    if (!hash_equals(OWNER, hash('sha256', $text('code')))) out(403, ['ok' => false]);
    $here = count(array_filter(store(null, 'visits-now'), fn($t) => $t > $now - HERE));
    out(200, ['ok' => true, 'today' => $today, 'now' => $here, 'days' => (object) store(null, 'visits')]);
}
$id = $text('id');
if (!in_array($do, ['hi', 'here', 'get'], true) || !preg_match('/^[a-f0-9]{16}$/', $id)) out(400, ['ok' => false]);
if (preg_match('/bot|crawl|spider|slurp|preview|headless|lighthouse|externalhit|python|curl/i', (string) ($_SERVER['HTTP_USER_AGENT'] ?? 'bot'))) out(200, ['ok' => true]);
$what = $text('what');
if ($do === 'get' && !isset(GET[$what])) out(400, ['ok' => false]);

$add = [];
if ($do !== 'here') {
    $ip = trim(explode(',', (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? ''))[0]);
    store(function (array $d) use ($today, $id, $ip, $do, $what, $in, $text, &$add) {
        if (($d['day'] ?? '') !== $today) $d = ['day' => $today, 'salt' => bin2hex(random_bytes(16)), 'ids' => [], 'n' => []];
        if (!isset($d['ids'][$id])) {
            $h = substr(hash('sha256', $d['salt'] . $ip), 0, 16); $n = $d['n'][$h] ?? 0;
            if ($n >= ONE_PLACE || count($d['ids']) >= A_DAY) return $d;
            $d['n'][$h] = $n + 1; $d['ids'][$id] = '';
            $add = ['all', ($in['mobile'] ?? false) === true ? 'mobile' : 'pc', in_array($text('from'), FROM, true) ? $text('from') : 'direct'];
        }
        if ($do === 'get' && !str_contains($d['ids'][$id], GET[$what])) { $d['ids'][$id] .= GET[$what]; $add[] = $what; }     // one person counts once a day for each download
        return $d;
    }, 'visits-day');
    if ($add) store(function (array $all) use ($today, $add) {
        foreach ($add as $k) $all[$today][$k] = ($all[$today][$k] ?? 0) + 1;
        return $all;
    }, 'visits');
}
store(function (array $l) use ($id, $now) {
    $l = array_filter($l, fn($t) => $t > $now - HERE);
    if (isset($l[$id]) || count($l) < 5000) $l[$id] = $now;
    return $l;
}, 'visits-now');
out(200, ['ok' => true]);
