{
const $ = (s) => document.querySelector(s);
const bn = (n) => Number(n).toLocaleString("bn-BD");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const catName = Object.fromEntries(CATEGORIES);
const pic = (id, alt = "") => `<img src="img/${id}.webp" alt="${alt}" loading="lazy">`;
const ART = {
  // a small Caption Studio: the words light up one after the other, then the next font, colour and style is chosen (see "studio" below)
  caption: `<div class="studio" data-look="0" data-word="1"><div class="scene"><p><span>ভিডিওতে</span> <span>সাবটাইটেল</span> <span>বসান</span></p><i></i></div>
    <div class="dock"><b>ফন্ট</b><div class="fonts"><span>হিন্দ শিলিগুড়ি</span><span>গালাদা</span><span>নোটো সেরিফ</span></div>
    <b>রঙ</b><div class="dots"><i></i><i></i><i></i><i></i></div>
    <b>স্টাইল</b><div class="looks"><span>ক</span><span>ক</span><span>ক</span></div></div></div>`,
  // three scenes that wipe over each other: title, easing curve, lower third
  motion: `<div class="mg"><div class="mg-s"><svg viewBox="0 0 100 100" class="mg-ray"><path d="M50 50V9" transform="rotate(0 50 50)" pathLength="1"/><path d="M50 50V3" transform="rotate(30 50 50)" pathLength="1"/><path d="M50 50V9" transform="rotate(60 50 50)" pathLength="1"/><path d="M50 50V3" transform="rotate(90 50 50)" pathLength="1"/><path d="M50 50V9" transform="rotate(120 50 50)" pathLength="1"/><path d="M50 50V3" transform="rotate(150 50 50)" pathLength="1"/><path d="M50 50V9" transform="rotate(180 50 50)" pathLength="1"/><path d="M50 50V3" transform="rotate(210 50 50)" pathLength="1"/><path d="M50 50V9" transform="rotate(240 50 50)" pathLength="1"/><path d="M50 50V3" transform="rotate(270 50 50)" pathLength="1"/><path d="M50 50V9" transform="rotate(300 50 50)" pathLength="1"/><path d="M50 50V3" transform="rotate(330 50 50)" pathLength="1"/></svg><svg viewBox="0 0 100 100" class="mg-ring"><circle cx="50" cy="50" r="42" pathLength="1"/></svg><p><b>মো</b><b>শ</b><b>ন</b></p><u></u><u></u><u></u><u></u></div>
    <div class="mg-s"><svg viewBox="0 0 160 100"><g class="mg-grid"><path d="M20 14v68h122M20 48h122M81 14v68"/></g><path class="mg-curve" pathLength="1" d="M20 82C74 82 62 18 142 18"/><path class="mg-han" d="M20 82H70M142 18H88"/><circle class="mg-han" cx="70" cy="82" r="3"/><circle class="mg-han" cx="88" cy="18" r="3"/><rect x="16" y="78" width="8" height="8" transform="rotate(45 20 82)"/><rect x="138" y="14" width="8" height="8" transform="rotate(45 142 18)"/><circle class="mg-ball" r="7"/></svg><em>স্মুথ</em></div>
    <div class="mg-s"><i></i><i></i><i></i><p><b>গ্রাফিক্স</b></p><small><span>বাংলা টাইটেল, এক ক্লিকে</span></small><svg viewBox="0 0 40 40" class="mg-play"><circle cx="20" cy="20" r="19"/><path d="M15.500 11.500v17l14-8.500z"/></svg></div></div>`,
  // the silent parts are found, turn red, are cut out, and the talking closes up
  silence: `<div class="sc"><div class="sc-top"><span>চুপ অংশ খুঁজছে</span><span>২টা চুপ অংশ কাটা হলো</span></div><div class="sc-track"><div class="sc-a"><i style="height:45%"></i><i style="height:73%"></i><i style="height:43%"></i><i style="height:14%"></i><i style="height:34%"></i><i style="height:67%"></i><i style="height:49%"></i><i style="height:48%"></i><i style="height:95%"></i><i style="height:71%"></i><i style="height:15%"></i><i style="height:30%"></i><i style="height:25%"></i></div><div class="sc-g"><b>চুপ</b></div><div class="sc-a"><i style="height:25%"></i><i style="height:35%"></i><i style="height:37%"></i><i style="height:91%"></i><i style="height:86%"></i><i style="height:21%"></i><i style="height:59%"></i><i style="height:49%"></i><i style="height:16%"></i><i style="height:24%"></i><i style="height:66%"></i></div><div class="sc-g"><b>চুপ</b></div><div class="sc-a"><i style="height:34%"></i><i style="height:66%"></i><i style="height:90%"></i><i style="height:49%"></i><i style="height:20%"></i><i style="height:17%"></i><i style="height:45%"></i><i style="height:27%"></i><i style="height:63%"></i><i style="height:100%"></i><i style="height:65%"></i><i style="height:29%"></i></div></div><div class="sc-bar"><i></i></div><div class="sc-head"></div>
    <svg class="sc-cut" viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.500 7.700L20 17M8.500 16.300L20 7"/></svg></div>`,
  // a live mixer
  mixer: `<div class="mx"><div class="mx-top"><b>LIVE</b><span>মিক্সার</span></div>${["কথা", "মিউজিক", "ঢোল", "বাঁশি", "ইফেক্ট"].map((n) => `<div class="mx-ch"><div class="mx-lane"><i></i></div><div class="mx-vu"><i><u></u></i></div><span>${n}</span></div>`).join("")}</div>`,
  // the picture changes with the three wheels
  grade: `<div class="cg"><div class="cg-pic"><i></i></div>${["Lift", "Gamma", "Gain"].map((n) => `<div class="cg-w"><div><i></i></div><span>${n}</span></div>`).join("")}</div>`,
  // four fonts roll by, the word below changes its weight like a wave
  type: `<div class="ty"><div class="ty-big"><p><b>বাংলা</b><b>বাংলা</b><b>বাংলা</b><b>Aa</b><b>বাংলা</b></p></div><div class="ty-name"><p><span>হিন্দ শিলিগুড়ি</span><span>গালাদা</span><span>নোটো সেরিফ</span><span>Anek Latin</span><span>হিন্দ শিলিগুড়ি</span></p></div><div class="ty-wave"><b>টা</b><b>ই</b><b>পো</b><b>গ্রা</b><b>ফি</b></div></div>`,
  // a thumbnail: the background, the headline and its frame change as if somebody is editing it
  // 3D Motion Video: a picture, a voice and a JSON file go into the screen, a real video made with the tool plays on it
  motion3d: `<div class="m3"><p><span><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 17 5-5 4 4 3-3 4 4"/></svg>ছবি</span><span><svg viewBox="0 0 24 24"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4"/></svg>ভয়েস</span><span><svg viewBox="0 0 24 24"><path d="M9 4c-3 0-3 2-3 4s0 4-3 4c3 0 3 2 3 4s0 4 3 4M15 4c3 0 3 2 3 4s0 4 3 4c-3 0-3 2-3 4s0 4-3 4"/></svg>JSON</span></p><i></i><i></i><i></i><picture><source media="(prefers-reduced-motion: reduce)" srcset="img/motion3d-still.webp"><img src="img/motion3d.webp" alt="" width="640" height="360" loading="lazy"></picture></div>`,
  thumb: `<div class="tb"><svg viewBox="0 0 320 180"><rect class="tb-bg" width="320" height="180"/><path d="M225 100L625 100L618 176zM225 100L590 263L553 329zM225 100L493 397L431 443zM225 100L349 480L274 497zM225 100L183 498L108 483zM225 100L25 446L-37 402zM225 100L-99 335L-138 269zM225 100L-166 183L-175 107zM225 100L-166 17L-143 -56zM225 100L-99 -135L-48 -193zM225 100L25 -246L95 -278zM225 100L183 -298L260 -298zM225 100L349 -280L419 -250zM225 100L493 -197L544 -141zM225 100L590 -63L615 10z" fill="#fff" opacity=".13"/>
    <g class="tb-man" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"><path d="M165 184c0-38 24-52 62-52s62 14 62 52z" fill="#1c0b45"/><path d="M214 112h27v26q-13 13-27 0z" fill="#e9a77f"/><ellipse cx="227" cy="86" rx="30" ry="36" fill="#f6bd95"/><path d="M194 84c-7-42 16-56 36-54 24 0 40 20 30 54-4-16-12-22-20-26-14 8-32 6-40 6-4 6-5 12-6 20z" fill="#2b1720"/></g>
    <path d="M214 86v3M240 86v3" stroke="#2b1720" stroke-width="6" stroke-linecap="round"/><ellipse cx="227" cy="106" rx="8" ry="6" fill="#8e2436"/>
    <g class="tb-text" font-weight="700"><text x="20" y="66" font-size="44" fill="#fff" stroke="#150a30" stroke-width="9" stroke-linejoin="round" paint-order="stroke">এভাবে</text><text class="tb-hot" x="20" y="116" font-size="50" stroke="#150a30" stroke-width="9" stroke-linejoin="round" paint-order="stroke">বানান!</text></g>
    <rect x="20" y="136" width="104" height="27" rx="5" fill="#fff"/><text x="72" y="155" font-size="15" font-weight="700" text-anchor="middle" fill="#150a30">মাত্র ১ মিনিটে</text>
    <g class="tb-pick"><rect width="148" height="112" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="5 4"/><path d="M-4-4h8v8h-8zM144-4h8v8h-8zM-4 108h8v8h-8zM144 108h8v8h-8z" fill="#fff" stroke="#6b35ff" stroke-width="1.5"/></g></svg></div>`,
  // a channel's cover: the same picture on the TV, the computer and the phone, one after the other
  cover: (() => {
    const cv = (x, y, w, h, box) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${box}" preserveAspectRatio="xMidYMid slice"><rect class="cv-a" width="320" height="180"/><path class="cv-b" d="M0 0H72L18 180H0zM320 0H296L242 180H320z"/><path class="cv-c" d="M78 0h5L29 180h-5zM305 0h5L256 180h-5z"/>
      <circle class="cv-c" cx="91" cy="90" r="23.500"/><svg x="70" y="69" width="42" height="42" viewBox="0 0 84 84"><circle cx="42" cy="42" r="42" fill="#fff"/><path d="M8 84c0-18 14-26 34-26s34 8 34 26z" fill="#1c0b45"/><path d="M34 48h16v14q-8 7-16 0z" fill="#e9a77f"/><ellipse cx="42" cy="36" rx="16" ry="19" fill="#f6bd95"/><path d="M24 36c-4-24 9-32 20-30 13 0 21 11 16 29-2-9-6-12-10-14-8 4-17 3-21 3-3 3-3 7-5 12z" fill="#2b1720"/></svg>
      <text x="123" y="91" font-size="20" font-weight="700" fill="#fff">আপনার চ্যানেল</text><text class="cv-t" x="124" y="105" font-size="10" font-weight="600">প্রতি সপ্তাহে নতুন ভিডিও</text></svg>`;
    // what stands under the cover on the channel's page
    const page = (x, y, w, k) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="17" cy="19" r="13" class="cv-a"/><rect x="38" y="10" width="66" height="7" rx="3.500" fill="#1c0b45"/><rect x="38" y="22" width="44" height="5" rx="2.500" fill="#cfc3e6"/><g class="cv-sub"><rect x="${w / k - 66}" y="9" width="62" height="19" rx="9.500" fill="#e3232e"/><text x="${w / k - 35}" y="22.500" font-size="10" font-weight="700" text-anchor="middle" fill="#fff">সাবস্ক্রাইব</text></g></g>`;
    return `<div class="cv"><svg viewBox="0 0 320 200">
    <g class="cv-s"><path d="M146 170h28v16h34v8h-96v-8h34z" fill="#1c0b45"/><rect x="24" y="12" width="272" height="160" rx="9" fill="#1c0b45"/>${cv(30, 18, 260, 146.25, "0 0 320 180")}</g>
    <g class="cv-s"><path d="M8 178h304l-10 12a8 8 0 0 1-6 3H24a8 8 0 0 1-6-3z" fill="#1c0b45"/><rect x="34" y="14" width="252" height="164" rx="9" fill="#1c0b45"/><rect x="41" y="21" width="238" height="150" rx="3" fill="#fff"/>${cv(41, 21, 238, 52, "20 60 280 61")}${page(46, 76, 228, 1)}<rect x="49" y="120" width="68" height="42" rx="5" class="cv-a"/><rect x="126" y="120" width="68" height="42" rx="5" fill="#ffd02e"/><rect x="203" y="120" width="68" height="42" rx="5" fill="#1c0b45"/></g>
    <g class="cv-s"><rect x="68" y="-6" width="184" height="300" rx="26" fill="#1c0b45"/><rect x="76" y="2" width="168" height="284" rx="18" fill="#fff"/><circle cx="160" cy="11" r="3.500" fill="#1c0b45"/>${cv(76, 21, 168, 49, "61 60 206 60")}${page(81, 77, 160, .86)}<rect x="86" y="116" width="148" height="74" rx="8" class="cv-a"/><path d="M151 139v28l24-14z" fill="#fff"/><rect x="86" y="198" width="148" height="74" rx="8" fill="#ffd02e"/></g></svg>
    <p><span>টিভি</span><span>কম্পিউটার</span><span>ফোন</span></p></div>`;
  })(),
// sound buttons that are pressed one after the other, each with its wave below
  pads: `<div class="pads" data-pad="0"><div class="keys"><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M7.500 13.500a4.700 4.700 0 0 0 9 0zM8 9.500l1.500-1 1.500 1M13 9.500l1.500-1 1.500 1"/></svg>হাসি</span><span><svg viewBox="0 0 24 24"><path d="M6 21V3h9v18M3 21h18M15 5l4 2v14M12 12v.500"/></svg>দরজা</span><span><svg viewBox="0 0 24 24"><path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/></svg>হুশ</span><span><svg viewBox="0 0 24 24"><path d="M3 16v-4l3-1 2-4h7l3 4 3 1v4zM6 11h12"/><circle cx="7.500" cy="17" r="2"/><circle cx="16.500" cy="17" r="2"/></svg>গাড়ি</span><span><svg viewBox="0 0 24 24"><path d="M7 14a4 4 0 0 1 0-8 5 5 0 0 1 9.500 1A3.500 3.500 0 0 1 17 14zM8 17l-1 3M12.500 17l-1 3M17 17l-1 3"/></svg>বৃষ্টি</span><span><svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4M12 3v2"/></svg>ঘণ্টা</span></div><div class="strip"><b></b><i style="height:16%"></i><i style="height:64%"></i><i style="height:87%"></i><i style="height:78%"></i><i style="height:47%"></i><i style="height:17%"></i><i style="height:25%"></i><i style="height:19%"></i><i style="height:38%"></i><i style="height:42%"></i><i style="height:21%"></i><i style="height:51%"></i><i style="height:87%"></i><i style="height:97%"></i><i style="height:73%"></i><i style="height:26%"></i><i style="height:50%"></i><i style="height:70%"></i><i style="height:61%"></i><i style="height:36%"></i><i style="height:18%"></i><i style="height:20%"></i><i style="height:41%"></i><i style="height:62%"></i><i style="height:61%"></i><i style="height:31%"></i><i style="height:48%"></i><i style="height:88%"></i><i style="height:99%"></i><i style="height:75%"></i><i style="height:33%"></i><i style="height:36%"></i><i style="height:49%"></i><i style="height:38%"></i><i style="height:18%"></i><i style="height:21%"></i><i style="height:27%"></i><i style="height:58%"></i><i style="height:81%"></i><i style="height:78%"></i></div></div>`,
  // the assistant: a robot that does the jobs of its list one by one
  robot: `<div class="bot" data-job="1"><svg viewBox="0 0 120 150"><path class="ear" d="M60 24V11"/><circle class="bulb" cx="60" cy="8" r="6"/>
    <rect x="10" y="46" width="12" height="24" rx="6" fill="#c3a9ff"/><rect x="98" y="46" width="12" height="24" rx="6" fill="#c3a9ff"/><rect x="18" y="22" width="84" height="70" rx="24" fill="#fff"/><rect x="27" y="34" width="66" height="44" rx="17" fill="#1c0b45"/>
    <g class="eyes" fill="#35d6f2"><rect x="41" y="46" width="10" height="15" rx="5"/><rect x="69" y="46" width="10" height="15" rx="5"/></g><path d="M52 67q8 6 16 0" fill="none" stroke="#35d6f2" stroke-width="3" stroke-linecap="round"/>
    <path class="arm" d="M91 108q14-4 16-20" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M29 108q-12 6-11 24" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
    <path d="M30 116a18 18 0 0 1 18-18h24a18 18 0 0 1 18 18v34H30z" fill="#fff"/><circle cx="60" cy="122" r="13" fill="#ffd02e"/><path d="M56 115.500v13l10.500-6.500z" fill="#1c0b45"/></svg>
    <div class="jobs"><em>ভিডিওটা রেডি করে দাও</em><span>ক্যাপশন লেখা</span><span>চুপ অংশ কাটা</span><span>সাউন্ড বসানো</span><span>কালার ঠিক করা</span></div></div>`,
  carousel: `<div class="cr"><div>${["tp-science-o6-4", "tp-auto-o1-1", "tp-food-o3-5", "tp-travel-o1-1", "tp-culture-o3-5", "tp-news-o6-4", "tp-sports-o3-5", "tp-shop-o1-1"].map((x) => `<figure>${pic(x)}</figure>`).join("")}</div></div>`,
};
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let beat = 1, count = 0;
  setInterval(() => {
    beat = (beat + 1) % 15; // five beats for each look: three words, then the whole line for two
    for (const el of document.querySelectorAll(".studio")) { el.dataset.look = Math.floor(beat / 5); el.dataset.word = beat % 5; }
    for (const el of document.querySelectorAll(".pads")) el.dataset.pad = Math.floor(count / 2) % 6;
    for (const el of document.querySelectorAll(".bot")) el.dataset.job = Math.min(4, Math.floor(count / 2) % 7);
    count++;
  }, 520);
}
const face = (t) => `<div class="pic ${t.cat}">${t.art ? ART[t.art] : pic(t.img)}</div>`;
const term = (s) => s.days ? `${bn(s.days)} দিন` : "লাইফটাইম";
// the ways to pay on the order card: a press shows where the money goes, and the form asks for the number that belongs to it
const mobile = (id, name, color, to, proof) => ({ id, name, color, to, proof, short: proof.split(" ")[1], unit: (s) => `${s.price} Tk`, sum: (s) => `৳${bn(s.price)}`, where: `${name} নম্বর (Personal)`, how: `${name} অ্যাপে <b>Send Money</b> বেছে এই নম্বরে টাকা পাঠান।`, hint: "টাকা পাঠানোর পর যেটা পাবেন" });
const WAYS = [
  mobile("bkash", "bKash", "#e2136e", SHOP.bkash, "bKash TrxID"), mobile("nagad", "Nagad", "#e8590c", SHOP.nagad, "Nagad TxnID"),
  { id: "binance", name: "Binance", color: "#b77900", to: SHOP.binance, proof: "Binance Order ID", short: "Order ID", unit: (s) => `${s.usdt} USDT`, sum: (s) => `${s.usdt} USDT`, where: "Binance ID", qr: "img/binance-qr.webp", how: "Binance অ্যাপে QR স্ক্যান করুন, অথবা <b>Pay</b> থেকে <b>Send</b>-এ গিয়ে এই ID-তে পাঠান।", hint: "টাকা পাঠানোর পর যেটা পাবেন" },
];
const MARK = { bkash: `<img src="img/bkash.webp" width="38" height="38" alt="">`, nagad: `<img src="img/nagad.webp" width="38" height="38" alt="">`, binance: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 3 5 5-2 2-3-3-3 3-2-2zM5 10l2 2-2 2-2-2zm14 0 2 2-2 2-2-2zm-7 0 2 2-2 2-2-2zm-3 4 3 3 3-3 2 2-5 5-5-5z"/></svg>` };
const less = (s) => `${bn(Math.floor((1 - s.price / s.was) * 100))}% ছাড়`;
const until = (s) => new Date(s.offer.ends).toLocaleDateString("bn-BD", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" });
const left = (s) => `<div class="left" data-ends="${s.offer.ends}" role="timer" aria-label="অফার শেষ হতে বাকি"><em>অফার বাকি আর মাত্র</em>${["দিন", "ঘণ্টা", "মিনিট", "সেকেন্ড"].map((n) => `<span><b></b>${n}</span>`).join("")}</div>`;
const offer = (s) => s.was ? `<div class="deal"><p><b>${s.offer ? "এই বছরের সেরা অফার" : "লাইফটাইম অফার"}</b><mark>${less(s)}</mark></p><p class="deal-p"><s>৳${bn(s.was)}</s><strong>৳${bn(s.price)}</strong><b>${s.days ? term(s) : "একবার দিলেই লাইফটাইম"}</b></p>${s.offer ? `<p>${until(s)} থেকে দাম ৳${bn(s.offer.next)}</p>${left(s)}` : ""}</div>` : "";
const tick = () => { for (const el of document.querySelectorAll("[data-ends]")) {
  const n = Math.ceil((Date.parse(el.dataset.ends) - Date.now()) / 1000); if (n <= 0) { location.reload(); return; }
  const v = [Math.floor(n / 86400), Math.floor(n / 3600) % 24, Math.floor(n / 60) % 60, n % 60]; el.querySelectorAll("b").forEach((b, i) => { const t = bn(v[i]); if (b.textContent !== t) b.textContent = t; });
} };
setInterval(tick, 1000); addEventListener("DOMContentLoaded", tick);
const cost = (s) => `<div class="cost">ফ্রি-তে শুরু, Pro ${s.was ? `<s>৳${bn(s.was)}</s> ` : ""}<b>৳${bn(s.price)}</b> / ${term(s)}${s.was ? `<small class="cut"><mark>${less(s)}</mark>${s.offer ? ` ${until(s)} থেকে ৳${bn(s.offer.next)}` : ""}</small>` : ""}${s.offer ? left(s) : ""}</div>`;
const ICON = {
  win: `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M5 5h18v18H5zM25 5h18v18H25zM5 25h18v18H5zM25 25h18v18H25z"/></svg>`,
  mac: `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="4" d="M17 17h14v14H17zM17 17h-5a5.500 5.500 0 1 1 5-5zM31 17v-5a5.500 5.500 0 1 1 5 5zM31 31h5a5.500 5.500 0 1 1-5 5zM17 31v5a5.500 5.500 0 1 1-5-5z"/></svg>`,
};
ICON.iphone = `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="4" d="M14 5h20a3 3 0 0 1 3 3v32a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM20 37h8"/></svg>`;
ICON.android = `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M8 32a16 16 0 0 1 32 0zM13.500 9.500l2.600-1.500 4 7-2.600 1.500zM34.500 9.500l-2.600-1.500-4 7 2.600 1.500z"/><circle cx="17.500" cy="25.500" r="2" fill="#5f22dd"/><circle cx="30.500" cy="25.500" r="2" fill="#5f22dd"/></svg>`;
const also = (d) => d.also ? `<a class="also" href="${esc(d.also.link)}">${d.also.text}</a>` : "";
// the picture between the computer's steps and the phone's: the same video goes from the laptop to both phones
const PART = `<svg viewBox="0 0 640 300" aria-hidden="true"><defs><clipPath id="pc-clip"><rect x="52" y="86" width="256" height="150" rx="6"/></clipPath><clipPath id="p1"><rect x="438" y="82" width="82" height="260" rx="13"/></clipPath><clipPath id="p2"><rect x="542" y="126" width="82" height="230" rx="13"/></clipPath></defs>
  <g fill="none" stroke="#1c0b45" stroke-opacity=".16" stroke-width="2"><circle cx="330" cy="330" r="150"/><circle cx="330" cy="330" r="235"/><circle cx="330" cy="330" r="330"/></g>
  <rect x="40" y="74" width="280" height="174" rx="16" fill="#1c0b45"/><rect x="52" y="86" width="256" height="150" rx="6" fill="#5f22dd"/>
  <image href="img/tp-travel-o1-1.webp" x="52" y="86" width="256" height="104" clip-path="url(#pc-clip)" preserveAspectRatio="xMidYMid meet"/>
  <g clip-path="url(#pc-clip)"><path d="M52 196h256v40H52z" fill="#2a0c6b"/><rect x="60" y="202" width="66" height="12" rx="3" fill="#8b5cf6"/><rect x="130" y="202" width="104" height="12" rx="3" fill="#ffd02e"/><rect x="238" y="202" width="62" height="12" rx="3" fill="#8b5cf6"/><rect x="60" y="218" width="176" height="12" rx="3" fill="#17a34a"/><path d="M176 196v40" stroke="#ff5a4f" stroke-width="2.500"/></g>
  <path d="M14 248h332l-13 20a10 10 0 0 1-8 4H35a10 10 0 0 1-8-4z" fill="#2a0c6b"/><path d="M150 248h60a8 8 0 0 1-8 8h-44a8 8 0 0 1-8-8z" fill="#5f22dd"/>
  <path class="arc" d="M200 60C262 6 396 4 474 62" fill="none" stroke="#1c0b45" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 13"/>
  <rect x="430" y="74" width="98" height="280" rx="20" fill="#1c0b45"/><rect x="438" y="82" width="82" height="280" rx="13" fill="#5f22dd"/><image href="img/tp-travel-o1-1.webp" x="440" y="130" width="78" height="78" clip-path="url(#p1)" preserveAspectRatio="xMidYMid meet"/><rect x="464" y="88" width="30" height="8" rx="4" fill="#1c0b45"/><rect x="448" y="232" width="62" height="9" rx="3" fill="#ffd02e"/><rect x="448" y="246" width="42" height="9" rx="3" fill="#8b5cf6"/>
  <rect x="534" y="118" width="98" height="260" rx="16" fill="#1c0b45"/><rect x="542" y="126" width="82" height="260" rx="10" fill="#2a0c6b"/><image href="img/tp-food-o1-1.webp" x="544" y="168" width="78" height="78" clip-path="url(#p2)" preserveAspectRatio="xMidYMid meet"/><circle cx="583" cy="135" r="4" fill="#1c0b45"/><rect x="552" y="262" width="62" height="9" rx="3" fill="#17a34a"/><rect x="552" y="276" width="42" height="9" rx="3" fill="#ffd02e"/>
  <g class="fly"><circle r="17" fill="#5f22dd"/><path d="M-5-8 9 0-5 8z" fill="#fff"/></g></svg>`;
// Windows: the setup at work. Mac: SX Studio dragged onto Applications
const GUIDE = {
  win: `<svg viewBox="0 0 640 300" aria-hidden="true"><g fill="#fff" fill-opacity=".1"><path d="M18 34h128v128H18zM158 34h128v128H158zM18 174h128v140H18zM158 174h128v140H158z"/></g>
    <rect x="150" y="48" width="452" height="290" rx="16" fill="#1c0b45"/><rect x="156" y="54" width="440" height="284" rx="11" fill="#fff"/><path d="M156 92V65a11 11 0 0 1 11-11h418a11 11 0 0 1 11 11v27z" fill="#f1ebff"/>
    <image href="img/sx-studio.webp" x="162" y="61" width="33" height="25"/><text x="200" y="79" font-size="16" font-weight="600" fill="#1c0b45">SX Studio Setup</text><path d="M516 73h12M546 67h12v12h-12zM572 67l12 12M584 67l-12 12" fill="none" stroke="#5d4f80" stroke-width="2"/>
    <image href="img/sx-studio.webp" x="167" y="117" width="114" height="87"/><text x="292" y="156" font-size="27" font-weight="700" fill="#1c0b45">SX Studio</text>
    <rect x="292" y="178" width="270" height="16" rx="8" fill="#e6dcfb"/><rect class="load" x="292" y="178" width="270" height="16" rx="8" fill="#ffd02e"/>
    <rect x="452" y="224" width="110" height="42" rx="10" fill="#5f22dd"/><text x="507" y="251" font-size="18" font-weight="700" fill="#fff" text-anchor="middle">Install</text><path d="M546 256l0 32 8-7 6 13 7-3-6-13 10-1z" fill="#1c0b45" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></svg>`,
  mac: `<svg viewBox="0 0 640 300" aria-hidden="true"><path fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="26" d="M130 110h120v120H130zM130 110H92a38 38 0 1 1 38-38zM250 110V72a38 38 0 1 1 38 38zM250 230h38a38 38 0 1 1-38 38zM130 230v38a38 38 0 1 1-38-38z"/>
    <rect x="130" y="40" width="472" height="300" rx="18" fill="#fff"/><path d="M130 82V58a18 18 0 0 1 18-18h436a18 18 0 0 1 18 18v24z" fill="#f1ebff"/><circle cx="154" cy="61" r="7" fill="#ff5a4f"/><circle cx="176" cy="61" r="7" fill="#ffd02e"/><circle cx="198" cy="61" r="7" fill="#17a34a"/><text x="366" y="67" font-size="16" font-weight="600" fill="#1c0b45" text-anchor="middle">SX Studio for Mac</text>
    <rect x="176" y="126" width="116" height="96" rx="22" fill="none" stroke="#d9ccf7" stroke-width="3" stroke-dasharray="8 8"/><path d="M302 174h112M400 160l16 14-16 14" fill="none" stroke="#5f22dd" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M440 142a10 10 0 0 1 10-10h34l12 14h52a10 10 0 0 1 10 10v58a10 10 0 0 1-10 10h-98a10 10 0 0 1-10-10z" fill="#5f22dd"/><path d="M440 160h118v54a10 10 0 0 1-10 10h-98a10 10 0 0 1-10-10z" fill="#8b5cf6"/><path d="M481 208l18-34 18 34M487 197h24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="234" y="254" font-size="17" font-weight="600" fill="#1c0b45" text-anchor="middle">SX Studio</text><text x="499" y="254" font-size="17" font-weight="600" fill="#1c0b45" text-anchor="middle">Applications</text>
    <image class="drag" href="img/sx-studio.webp" x="169" y="124" width="130" height="99"/></svg>`,
};
const install = (s) => (s.install || []).map((x) => `${x.part ? `<div class="part"><div><h2>${x.part[0]}</h2><p>${x.part[1]}</p></div>${PART}</div>` : ""}<div class="install" id="install-${x.os}">${GUIDE[x.os] ? `<div class="part ${x.os}"><div><h2>${x.title}</h2><p>${x.lead}</p></div>${GUIDE[x.os]}</div>` : `<h2>${x.title}</h2>`}<ol class="steps" style="--r:${Math.ceil(x.steps.length / 2)}">${x.steps.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("")}</ol></div>`).join("");
// a download starts and the page goes to the steps for it
// pictures and reviews above the place that was asked for arrive while the page is still moving and push it down: follow it until it stands still
// one movement of our own: the browser's smooth scrolling began anew with every change of the page's height, and that looked like shaking
let goal = null, goalEnd = 0, going = 0;
const away = () => goal.getBoundingClientRect().top - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) - (parseFloat(getComputedStyle(goal).scrollMarginTop) || 0);
const move = (y) => { if (Math.abs(y) >= .5) scrollBy({ top: y, behavior: "instant" }); };
const toGoal = () => { if (goal && !going) move(away()); };
const goTo = (el) => {
  if (!el) return; goal = el; clearTimeout(goalEnd); goalEnd = setTimeout(() => { goal = null; }, 5000); cancelAnimationFrame(going); going = 0;
  if (document.hidden || matchMedia("(prefers-reduced-motion:reduce)").matches) return toGoal();
  const D = Math.min(1100, 450 + Math.abs(away()) * .12), left = (t) => t < .5 ? 1 - 4 * t ** 3 : 4 * (1 - t) ** 3; let from = 0, before = 1;
  const step = (now) => {
    if (!goal) { going = 0; return; }
    from ||= now; const t = Math.min(1, (now - from) / D), rest = left(t);   // (each step takes its share of the way that is left now, so a page that grows meanwhile does not matter)
    move(away() * (1 - rest / before)); before = rest; going = t < 1 ? requestAnimationFrame(step) : 0;
  };
  going = requestAnimationFrame(step);
};
const me = document.querySelector("#about");
if (me) { me.classList.add("wait"); new IntersectionObserver(([e]) => { if (e.isIntersecting) me.classList.remove("wait"); me.classList.toggle("go", e.isIntersecting); }, { threshold: .35 }).observe(me.querySelector(".face")); }
// the running light of the review cards (style.css) also on every "Pro কিনুন" button and on the two boxes with the Pro price; made again when the search draws them anew
const light = () => { for (const el of document.querySelectorAll("header .btn, .btn[href$='#buy'], .flag, .plan.pro")) if (!el.querySelector(":scope > .rv-light")) {
  el.classList.add("lit");
  for (const k of el.matches(".plan") ? ["rv-glow", "rv-light"] : ["rv-light"]) { const l = document.createElement("i"); l.className = k; l.ariaHidden = "true"; l.style.setProperty("--at", `-${Math.round(performance.now() % 6000)}ms`); el.append(l); }
} };
new MutationObserver(light).observe(document.querySelector("main"), { childList: true, subtree: true }); light();
window.goTo = goTo;
new ResizeObserver(toGoal).observe(document.body);
// opened with a place in the address, for example from the page of one software
addEventListener("DOMContentLoaded", () => { if (location.hash) goTo(document.getElementById(location.hash.slice(1))); });
for (const how of ["wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(how, () => { goal = null; }, { passive: true, capture: true });
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href*='#']"); if (!a || a.target || a.hash.length < 2 || a.pathname !== location.pathname && !(/\/(index\.html)?$/.test(a.pathname) && /\/(index\.html)?$/.test(location.pathname))) return;
  const el = document.getElementById(a.hash.slice(1)); if (!el || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); if (location.hash !== a.hash) history.pushState(null, "", a.hash); goTo(el);
});
document.addEventListener("click", (e) => { const a = e.target.closest("a[data-os]"), to = a && document.getElementById(`install-${a.dataset.os}`); if (to) setTimeout(() => goTo(to), 300); });
const osCards = (s) => s.downloads.map((d) => `<div class="oscard">${ICON[d.icon]}<div><h3>${d.os}</h3><p>${d.need}${d.size ? `, ${d.size}` : ""}</p></div>${d.link
  ? `<a class="btn sun" href="${esc(d.link)}"${d.open ? "" : ` data-os="${d.icon}"`}>${d.open ? `${d.os}-এ খুলুন` : `${d.os}-এর জন্য ডাউনলোড`}</a>` : `<span class="btn" aria-disabled="true">শীঘ্রই আসছে</span>`}${also(d)}${d.note ? `<p class="note">${d.note}</p>` : ""}</div>`).join("");
const coming = (s) => s.coming ? `<div class="coming"><mark>${s.coming.tag}</mark><b>${s.coming.title}</b><p>${s.coming.text}</p></div>` : "";
const downloads = (s) => `${coming(s)}<div class="dl">${s.downloads.map((d) => d.link
  ? `<a class="btn sun" href="${esc(d.link)}"${d.open ? "" : ` data-os="${d.icon}"`}><span>${d.open ? "খুলুন" : "ডাউনলোড"}</span><span>${d.os}</span></a>${also(d)}${d.note ? `<small>${d.note}</small>` : ""}`
  : `<span class="btn" aria-disabled="true"><span>${d.os}</span><span>শীঘ্রই আসছে</span></span>`).join("")}</div>`;
// free and Pro side by side, in the look of the software's own Pro card; the yellow button of the menu leads here first, then on to the order card
const SIGN = { film3d: `<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M12 8.500l3.500 2v4L12 16.500l-3.500-2v-4z"/><path d="M8.500 10.500l3.500 2 3.500-2M12 12.500v4"/>`, three: `<circle cx="12" cy="7" r="3.500"/><path d="M5 20.500c0-4.500 3-7 7-7s7 2.500 7 7z"/><path d="M12 13.500v7"/>`, cube: `<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>`,
  shapes: `<circle cx="7.500" cy="16.500" r="4"/><rect x="13.500" y="13" width="7" height="7" rx="1.500"/><path d="m12 3 4 7H8z"/>`, size: `<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5M9 9 4.500 4.500M15 9l4.500-4.500M9 15l-4.500 4.500M15 15l4.500 4.500"/>`, cc: `<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.500 10.500a2 2 0 1 0 0 3M17 10.500a2 2 0 1 0 0 3"/>`, banner: `<rect x="2.500" y="6.500" width="19" height="11" rx="2.500"/><circle cx="7.500" cy="12" r="2"/><path d="M12.500 10.500h6M12.500 13.500h4"/>`, image: `<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.500" cy="10" r="1.500"/><path d="m4 17 5-4 3 2.500 4-4 5 4.500"/>`, save: `<path d="M12 4v10m-4-4 4 4 4-4M5 19h14"/>`,
  motion: `<path d="m12 3 9 5-9 5-9-5zM4 12.500l8 4.500 8-4.500M4 16.500 12 21l8-4.500"/>`, sound: `<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4"/>`, cut: `<circle cx="6" cy="7" r="2.500"/><circle cx="6" cy="17" r="2.500"/><path d="M8 8.500 20 17M8 15.500 20 7"/>`, bolt: `<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z"/>`,
  file: `<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>`, more: `<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><path d="M16.750 13.500v6.500M13.500 16.750H20"/>` };
const CROWN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 7.500 7.500 11 12 4.500 16.500 11 21 7.500 19.200 17H4.800zM5 18.500h14v2H5z"/></svg>`;
const has = (v) => v === true ? `<svg class="yes" viewBox="0 0 24 24" role="img" aria-label="আছে"><circle cx="12" cy="12" r="11"/><path d="m7 12.500 3.300 3.300L17 9"/></svg>` : v === false ? `<svg class="no" viewBox="0 0 24 24" role="img" aria-label="নেই"><path d="m8 8 8 8M16 8l-8 8"/></svg>` : v;
const plans = (s) => `<div class="once"><p>অন্য জায়গায় একটা টুল কিনলেও প্রতি মাসে টাকা দিতে হয়। এখানে <b>একবার মাত্র ৳${bn(s.price)}</b> দিলেই সব টুল লাইফটাইম আপনার।</p>
    <ul>${["মাসিক পেমেন্ট নেই", "এক দামে সব টুল", "ভবিষ্যতের সব আপডেট ফ্রি, একই key-তে"].map((x) => `<li>${has(true).replace('role="img" aria-label="আছে"', 'aria-hidden="true"')}${x}</li>`).join("")}</ul></div>
  <div class="plan pro"><div class="pro-l"><h3><i>${CROWN}</i>${s.name.split(" ")[0]} Pro<b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 8.500c-5 0-5 7 0 7 4 0 5-7 9-7 5 0 5 7 0 7-4 0-5-7-9-7z"/></svg>আনলিমিটেড</b></h3>${offer(s) || `<div class="cost"><b>৳${bn(s.price)}</b> / ${term(s)}</div>`}
    <a class="btn sun" href="index.html#buy">Pro কিনুন</a><small>একটা key একটা কম্পিউটারে চলে।${s.compareNote ? `<br>${s.compareNote}` : ""}</small></div>
  <table class="pro-r"><thead><tr><th scope="col">যা যা পাবেন</th><th scope="col">ফ্রি</th><th scope="col"><span>${CROWN}Pro</span></th></tr></thead>
    <tbody>${s.compare.map(([k, n, a, b]) => `<tr><th scope="row"><div><i><svg viewBox="0 0 24 24" aria-hidden="true">${SIGN[k]}</svg></i><span>${n}</span></div></th><td>${has(a)}</td><td${typeof b === "string" ? ` class="un"` : ""}>${has(b)}</td></tr>`).join("")}</tbody></table></div>`;

const WA = `<svg class="wa" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>`;
const waLink = (text) => `https://wa.me/88${SHOP.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
for (const a of document.querySelectorAll("[data-wa]")) { a.href = waLink(); a.target = "_blank"; a.rel = "noopener"; a.innerHTML = `${WA}<span>${a.dataset.wa || SHOP.whatsapp}</span>`; }
for (const a of document.querySelectorAll("[data-mail]")) { a.href = `mailto:${SHOP.email}`; a.textContent = SHOP.email; }
for (const a of document.querySelectorAll("[data-fb]")) { a.href = SHOP.facebook; a.target = "_blank"; a.rel = "noopener"; }

// the code points at the address this page itself is open on
if ($("#qr") && location.hostname.endsWith("github.io")) $("#qr").src = "img/qr-git.svg";

if ($("#sky")) {
  if (location.hash === "#about") location.replace("about.html"); // it had its place here for one day
  const s = SOFTWARE[0];
  let cat = "all";
  const find = $("#find");
  $("#chips").innerHTML = [["all", "সব"], ...CATEGORIES].map(([id, n]) => `<button type="button" data-c="${id}">${n}</button>`).join("");
  const show = () => {
    const q = find.value.trim().toLowerCase();
    const hit = (cats, ...texts) => (cat === "all" || cats.includes(cat)) && (!q || [...texts, ...cats.map((c) => catName[c])].join(" ").toLowerCase().includes(q));
    for (const b of $("#chips").children) b.setAttribute("aria-pressed", b.dataset.c === cat);
    const big = cat === "all" && !q ? SOFTWARE : SOFTWARE.filter((x) => !x.tools && hit(x.category, x.name, x.short));
    $("#flags").innerHTML = big.map((x) => `<div class="flag"><div class="t"><div class="n"><img src="${x.logo}" alt=""><h3>${x.name}</h3></div><p>${x.short}</p>${cost(x)}<div class="row"><a class="btn" href="software.html?id=${x.id}">বিস্তারিত</a><a class="btn line" href="#buy">Pro কিনুন</a></div></div><div class="p">${pic("tp-video-o1-1")}</div></div>`).join("");
    const cards = SOFTWARE.flatMap((x) => (x.tools || []).filter((t) => hit([t.cat], t.name, t.text)).map((t) => `<a class="card" href="software.html?id=${x.id}#${t.id}">${face(t)}<div class="b"><h3>${t.name}</h3><p>${t.text}</p><small>${x.name}-র ভিতরে আছে</small></div></a>`));
    $("#grid").innerHTML = cards.join("") || (big.length ? "" : `<p class="none">এমন কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন, বা “সব” চাপুন।</p>`);
  };
  $("#chips").onclick = (e) => { const b = e.target.closest("button"); if (b) { cat = b.dataset.c; show(); } };
  find.oninput = show;
  show();

  // 1,000 different designs (all in one picture, 32 in a row, 72x54 each) on a spiral, pulled from the outside into the logo
  {
    const box = $("#tiles"), N = 1000, TURN = 48.37, STEP = 0.00213, SECONDS = 26;
    box.innerHTML = `<canvas role="img" aria-label="মোশন গ্রাফিক্স, থাম্বনেইল আর 3D ভিডিও বাইরে থেকে SX Studio-র ভেতরে ঢুকছে"></canvas><img src="${s.logo}" alt="">`;
    const c = box.firstChild, g = c.getContext("2d"), all = new Image(), more = new Image(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let on = false, going = false, time = 0, last = 0, size = 0;
    const draw = () => {
      const px = Math.round(box.getBoundingClientRect().width * Math.min(devicePixelRatio || 1, 2));
      if (px !== size) { size = px; c.width = c.height = px; }
      g.clearRect(0, 0, px, px);
      const w0 = ((2 * Math.PI) / TURN) * 1.02, R = px / 2 / (1 + w0 / 2), move = (time / SECONDS) * N;
      for (let i = 0; i < N; i++) {
        const u = (i + move) % N, r = R * Math.exp(-STEP * u), a = (i / TURN) * 2 * Math.PI + time * 0.05 + u * 0.0006, w = r * w0, h = w * 0.75;
        g.globalAlpha = Math.min(1, u / 70, (N - u) / 60);
        // every fourth one is a thumbnail or a 3D video (88 of them, 8 in a row, 144x81)
        if (i % 4 === 2 && more.naturalWidth) { const k = (i >> 2) * 37 % 88, W = w * 1.12, H = W * 0.5625; g.drawImage(more, (k % 8) * 144, (k >> 3) * 81, 144, 81, px / 2 + r * Math.cos(a) - W / 2, px / 2 + r * Math.sin(a) - H / 2, W, H); continue; }
        g.drawImage(all, (i % 32) * 72, Math.floor(i / 32) * 54, 72, 54, px / 2 + r * Math.cos(a) - w / 2, px / 2 + r * Math.sin(a) - h / 2, w, h);
      }
    };
    const run = (now) => {
      going = on && !calm;
      time += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw();
      if (going) requestAnimationFrame(run);
    };
    const go = () => { if (on && !going && all.naturalWidth) { going = true; last = performance.now(); requestAnimationFrame(run); } };
    all.onload = go;
    new IntersectionObserver((e) => { on = e[e.length - 1].isIntersecting; if (on && !all.src) { all.src = "img/thousand.webp"; more.src = "img/thumbs-small.webp"; } go(); }, { rootMargin: "300px" }).observe(box);
  }
  $("#burst").setAttribute("d", `M${Array.from({ length: 48 }, (_, k) => { const r = k % 2 ? 86 : 98, a = (k * Math.PI) / 24; return `${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`; }).join("L")}z`);
  $("#wave").innerHTML = Array.from({ length: 34 }, (_, k) => `<i style="height:${Math.round(18 + 82 * Math.abs(Math.sin(k * 0.55) * Math.cos(k * 0.21)))}%;animation-delay:${-(k * 0.13).toFixed(2)}s"></i>`).join("");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // the two big numbers count up from 0 each time you scroll to them, once the whole number is on the screen
    // each has its own counting sound, made for exactly this movement (1.5 s); quiet when the sound button says so or the browser does not allow sound yet
    const COUNT = 1500, noise = {};
    for (const [n, f] of [[9500, "count-motion"], [3500, "count-sound"]]) noise[n] = fetch(`img/${f}.mp3`, { priority: "low" }).then((r) => r.arrayBuffer()).catch(() => null);
    const hush = (el) => { try { el.noise?.stop(); } catch {} el.noise = null; };
    const sing = async (el, from) => {
      const ctx = window.heroCtx, n = el.dataset.count;
      const film = document.querySelector("#film video"); if (!ctx || ctx.state !== "running" || window.heroQuiet || film && !film.paused) return;   // (never two sounds at once)
      const bytes = await noise[n];
      if (!bytes) return;
      const sound = (el.sound ||= await ctx.decodeAudioData(bytes.slice(0))), late = (performance.now() - from) / 1000;
      if (!el.run || late > 1 || window.heroQuiet) return;
      hush(el);
      el.noise = ctx.createBufferSource();
      el.noise.buffer = sound;
      el.noise.connect(ctx.destination);
      el.noise.start(0, late);
    };
    const show = (el, n) => { el.textContent = Math.round(n).toLocaleString("bn-BD"); };
    const seen = new IntersectionObserver((all) => { for (const { target: el, intersectionRatio: r } of all) {
      if (r === 0) { cancelAnimationFrame(el.run); el.run = 0; hush(el); show(el, 0); }
      else if (r > 0.9 && !el.run) {
        const end = +el.dataset.count, from = performance.now();
        const step = (now) => { const t = Math.min(1, Math.max(0, now - from) / COUNT); show(el, end * (1 - (1 - t) ** 2.5)); if (t < 1) el.run = requestAnimationFrame(step); };
        el.run = requestAnimationFrame(step);
        sing(el, from);
      }
    } }, { threshold: [0, 0.95], rootMargin: "-76px 0px 0px" });
    for (const el of document.querySelectorAll("[data-count]")) seen.observe(el);
    // the number beside a text keeps the place of its widest digits while it counts: otherwise that text breaks into one line, two lines, one line and the whole page shakes
    const room = () => { for (const el of document.querySelectorAll(".sounds [data-count]")) {
      const was = el.textContent, end = (+el.dataset.count).toLocaleString("bn-BD"); el.style.removeProperty("--room"); let w = 0;
      for (const d of "০১২৩৪৫৬৭৮৯") { el.textContent = end.replace(/[০-৯]/g, d); w = Math.max(w, el.offsetWidth); }
      el.textContent = was; el.style.setProperty("--room", `${(w / parseFloat(getComputedStyle(el).fontSize)).toFixed(3)}em`);
    } };
    room(); document.fonts?.ready.then(room);
  }
  $("#os").innerHTML = osCards(s);
  $("#os").insertAdjacentHTML("beforebegin", coming(s));
  // the QR code brings phones here: the big button is the right one for this phone, always the newest version
  { const b = $("#phone-go"), ua = navigator.userAgent, d = s.downloads.find((x) => x.icon === (/Android/i.test(ua) ? "android" : /iPhone|iPad|iPod/.test(ua) ? "iphone" : ""));
    if (b && d) { b.href = d.link; b.textContent = d.open ? `${d.os}-এ খুলুন` : `${d.os} অ্যাপ নামান (${d.size})`; if (!d.open) b.dataset.os = d.icon; } }
  $("#os").insertAdjacentHTML("afterend", install(s));
  $("#plans").innerHTML = plans(s);
  $("#steps").innerHTML = `<li><b>PC code নিন</b>SX Studio খুলে “Upgrade to Lifetime” (লাইফটাইম আপগ্রেড) চাপুন, ৮ অক্ষরের একটা কোড দেখাবে।</li>
    <li><b>টাকা পাঠান</b>অর্ডার কার্ডে bKash, Nagad বা Binance বেছে নিন। কোথায় কত পাঠাবেন, সেখানেই দেখাবে।</li>
    <li><b>মেসেজ পাঠান</b>কার্ডের ঘরগুলো পূরণ করে মেসেজটা WhatsApp, ইমেইল বা <a href="${SHOP.facebook}" target="_blank" rel="noopener">Facebook</a>-এ পাঠান।</li>
    <li><b>Pro key বসান</b>টাকা হাতে মিলিয়ে দেখা হয়, তারপর আপনার key পাঠানো হয়। ${s.days ? `অ্যাপে বসালেই ${bn(s.days)} দিন চালু।` : "অ্যাপে বসালেই লাইফটাইম চালু।"}</li>`;
  const copy = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
  $("#ways").innerHTML = WAYS.map((w) => `<button type="button" data-way="${w.id}" style="--w:${w.color}"><i>${MARK[w.id]}</i>${w.name}</button>`).join("");
  let way; const choose = (id) => {
    way = WAYS.find((w) => w.id === id); for (const b of document.querySelectorAll("[data-way]")) b.setAttribute("aria-pressed", b.dataset.way === id);
    $("#way").style.setProperty("--w", way.color);
    $("#way").innerHTML = `${way.qr ? `<img src="${way.qr}" width="132" height="132" alt="Binance QR কোড">` : ""}<div class="to"><p><span>পাঠাবেন</span><strong>${way.sum(s)}</strong></p><p><span>${way.where}</span><strong class="no">${way.to}<button class="copy" type="button" id="cp">কপি</button></strong></p></div><p class="how">${way.how}</p>`;
    $("#proof").textContent = way.proof; $("#trx").placeholder = way.hint;
    $("#cp").onclick = async (e) => { e.target.textContent = (await copy(way.to)) ? "কপি হয়েছে" : "নিজে লিখে নিন"; };
  };
  for (const b of document.querySelectorAll("[data-way]")) b.onclick = () => { if (b.dataset.way !== way.id) { $("#trx").value = ""; choose(b.dataset.way); } }; choose("bkash");
  const text = () => `${s.name} Pro\nনাম: ${$("#name").value.trim()}\nPC code: ${$("#pc").value.trim().toUpperCase()}\nPaid with: ${way.name}\n${way.short}: ${$("#trx").value.trim().toUpperCase()}\n${way.unit(s)}, ${s.days ? s.days + " days" : "Lifetime"}`;
  $("#send").insertAdjacentHTML("afterbegin", WA);
  $("#order").onsubmit = (e) => { e.preventDefault(); window.open(waLink(text()), "_blank", "noopener"); $("#msg").textContent = "WhatsApp খুলছে। সেখানে “Send” চাপলেই মেসেজ চলে আসবে।"; };
  $("#copy").onclick = async () => { if ($("#order").reportValidity()) $("#msg").textContent = (await copy(text())) ? "কপি হয়েছে। এবার WhatsApp বা Facebook-এ পেস্ট করে পাঠান।" : "কপি হয়নি, “ইমেইলে পাঠান” চাপুন।"; };
  $("#mail").onclick = (e) => { e.preventDefault(); if ($("#order").reportValidity()) location.href = `mailto:${SHOP.email}?subject=${encodeURIComponent(s.name + " Pro")}&body=${encodeURIComponent(text())}`; };
  $("#faqs").innerHTML = FAQ.map(([q, a], i) => `<div class="qa${i ? "" : " on"}"><h3><button type="button" aria-expanded="${!i}" aria-controls="a${i}">${q}</button></h3><div class="ans" id="a${i}"><div><p>${a.replace("৳১,৯৯৯", `৳${bn(s.price)}`)}</p></div></div></div>`).join("");
  // the page keeps the length it has with the longest answer open: closing one moves nothing below it, also at the very end of the page
  const still = () => { const box = $("#faqs"), all = [...box.querySelectorAll(".qa")], head = all.reduce((n, x) => n + x.offsetHeight - x.querySelector(".ans").offsetHeight, 0); box.style.minHeight = `${Math.ceil(head + Math.max(...all.map((x) => x.querySelector(".ans>div").scrollHeight)))}px`; };
  still(); addEventListener("resize", still); document.fonts?.ready.then(still);
  // one answer at a time: the one before it closes while the new one opens (the movement is in style.css)
  $("#faqs").onclick = (e) => { const b = e.target.closest("button"); if (b) for (const x of $("#faqs").querySelectorAll("button")) x.setAttribute("aria-expanded", x.closest(".qa").classList.toggle("on", x === b && !b.closest(".qa").classList.contains("on"))); };
}

if ($("#product")) {
  const s = SOFTWARE.find((x) => x.id === new URLSearchParams(location.search).get("id")) || SOFTWARE[0];
  document.title = `${s.name} · SX Studio Universe`;
  $("#product").innerHTML = `<section class="band phead"><div class="in"><div><div class="n"><img src="${s.logo}" alt=""><h1>${s.name}</h1></div><p>${s.short}</p>${downloads(s)}</div><div>${s.shot ? `<img class="shot" src="${s.shot}" alt="${s.name}-র স্ক্রিন">` : pic("tp-video-o1-1")}</div></div></section>
    ${s.install ? `<section class="band" style="padding-bottom:0"><div class="in">${install(s)}</div></section>` : ""}
    <section class="band"><div class="in"><h2>ভিতরে যা আছে</h2>${(s.tools || []).map((t) => `<article class="tool" id="${t.id}">${face(t)}<div><h3>${t.name}</h3><p>${t.text}</p></div></article>`).join("")}</div></section>
    <section class="band prices"><div class="in"><h2>Pro কিনলে যা যা পাবেন</h2><div class="plans">${plans(s)}</div></div></section>
    <section class="band" style="padding-top:0"><div class="in needs"><h2>আপনার কম্পিউটারে চলবে?</h2><dl>${s.needs.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div></section>`;
  if (location.hash) goTo(document.getElementById(location.hash.slice(1)));
}

/* the thumbnails in the card: rows that pass slowly, one to the left, the next to the right; only what is seen is drawn */
{ const box = $(".reel-t"); if (box) {
  const c = box.firstElementChild, g = c.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, strips = [new Image(), new Image()];
  let on = false, id = 0, at = 0, last = 0;
  const draw = () => {
    const W = c.width, H = c.height, gap = 14 / 188, n = Math.max(2, Math.round(H / W * 5.2)), h = H / (n + (n - 1) * gap), step = h * 350 / 188;
    g.clearRect(0, 0, W, H);
    for (let r = 0; r < n; r++) { const s = strips[r % 2]; if (!s.naturalWidth) continue;
      const way = r % 2 ? -at : at, from = (((way + r * 3.4) % 11) + 11) % 11, y = r * h * (1 + gap);
      for (let k = Math.floor(from); (k - from) * step < W; k++) g.drawImage(s, (k % 11) * 350, 0, 336, 188, (k - from) * step, y, h * 336 / 188, h); }
  };
  const size = () => { const r = box.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * k), h = Math.round(r.height * k); if (w && h && (w !== c.width || h !== c.height)) { c.width = w; c.height = h; } draw(); };
  const tick = (t) => { at += Math.min(50, t - last) * 0.00014; last = t; draw(); id = on ? requestAnimationFrame(tick) : 0; };
  strips.forEach((s) => { s.onload = draw; }); new ResizeObserver(size).observe(box);
  new IntersectionObserver((e) => { on = e[e.length - 1].isIntersecting && !calm; if (e[e.length - 1].isIntersecting && !strips[0].src) strips.forEach((s, i) => { s.src = `img/thumbs-${i + 1}.webp`; }); if (on && !id) { last = performance.now(); id = requestAnimationFrame(tick); } }, { rootMargin: "200px" }).observe(box);
} }
}
