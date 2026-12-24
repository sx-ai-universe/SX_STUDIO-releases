{
const $ = (s) => document.querySelector(s);
const bn = (n) => Number(n).toLocaleString("bn-BD");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const catName = Object.fromEntries(CATEGORIES);
const pic = (id, alt = "") => `<img src="img/${id}.webp" alt="${alt}" loading="lazy">`;
const ART = {
  caption: `<div class="cap">আজকে আমরা শিখবো<br><mark>ভিডিও এডিটিং</mark></div>`,
  chat: `<div class="chat"><span>এই ভিডিওর ক্যাপশন করো, তারপর চুপ থাকা অংশ কাটো</span><span>দুইটা ধাপে করব। শুরু করি?</span></div>`,
  carousel: `<div class="car">${["tp-science-o6-4", "tp-culture-o3-5", "tp-auto-o1-1"].map((x) => pic(x)).join("")}</div>`,
};
const face = (t) => `<div class="pic ${t.cat}">${t.art ? ART[t.art] : pic(t.img)}</div>`;
const cost = (s) => `<div class="cost">ফ্রি-তে শুরু, Pro <b>৳${bn(s.price)}</b> / ${bn(s.days)} দিন</div>`;
const ICON = {
  win: `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M5 5h18v18H5zM25 5h18v18H25zM5 25h18v18H5zM25 25h18v18H25z"/></svg>`,
  mac: `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="4" d="M17 17h14v14H17zM17 17h-5a5.500 5.500 0 1 1 5-5zM31 17v-5a5.500 5.500 0 1 1 5 5zM31 31h5a5.500 5.500 0 1 1-5 5zM17 31v5a5.500 5.500 0 1 1-5-5z"/></svg>`,
};
const osCards = (s) => s.downloads.map((d) => `<div class="oscard">${ICON[d.icon]}<div><h3>${d.os}</h3><p>${d.need}${d.size ? `, ${d.size}` : ""}</p></div>${d.link
  ? `<a class="btn sun" href="${esc(d.link)}">${d.os}-এর জন্য ডাউনলোড</a>` : `<span class="btn" aria-disabled="true">শীঘ্রই আসছে</span>`}${d.note ? `<p class="note">${d.note}</p>` : ""}</div>`).join("");
const downloads = (s) => `<div class="dl">${s.downloads.map((d) => d.link
  ? `<a class="btn sun" href="${esc(d.link)}"><span>ডাউনলোড</span><span>${d.os}</span></a>${d.note ? `<small>${d.note}</small>` : ""}`
  : `<span class="btn" aria-disabled="true"><span>${d.os}</span><span>শীঘ্রই আসছে</span></span>`).join("")}</div>`;
const plans = (s) => `<div class="plan"><h3>ফ্রি</h3><div class="cost"><b>৳০</b></div><ul>${s.free.map((x) => `<li>${x}</li>`).join("")}</ul><a class="btn" href="index.html#download">ডাউনলোড</a></div>
  <div class="plan pro"><h3>Pro</h3><div class="cost"><b>৳${bn(s.price)}</b> / ${bn(s.days)} দিন</div><ul>${s.pro.map((x) => `<li>${x}</li>`).join("")}</ul><a class="btn sun" href="index.html#buy">Pro কিনুন</a></div>`;

for (const a of document.querySelectorAll("[data-mail]")) { a.href = `mailto:${SHOP.email}`; a.textContent = SHOP.email; }
for (const a of document.querySelectorAll("[data-fb]")) { a.href = SHOP.facebook; a.target = "_blank"; a.rel = "noopener"; }

if ($("#sky")) {
  const s = SOFTWARE[0];
  // name, left %, top %, width %
  const around = [["tp-culture-o1-1", 27, 17, 38], ["tp-auto-o1-1", 77, 21, 28], ["tp-food-o1-1", 22, 52, 36], ["tp-geography-o1-1", 80, 55, 36], ["tp-travel-o1-1", 31, 83, 37], ["tp-culture-o3-5", 69, 84, 25]];
  $("#sky").innerHTML = `<svg viewBox="0 0 100 92" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".35"><circle cx="50" cy="46" r="18"/><circle cx="50" cy="46" r="32"/><circle cx="50" cy="46" r="47"/></g><g fill="#ffd02e"><circle cx="50" cy="14" r="1.300"/><circle cx="64.500" cy="35.500" r="1"/><circle cx="7" cy="27.500" r="1.300"/><circle cx="50" cy="93" r="1.600"/></g></svg>
    <img class="sun" src="${s.logo}" alt="">` + around.map(([id, x, y, w], i) => `<img src="img/${id}.webp" alt="" style="left:${x}%;top:${y}%;width:${w}%;animation-delay:${-i * 1.1}s">`).join("");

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

  $("#tiles").innerHTML = ["tp-shop-o1-1", "tp-food-o3-5", "tp-news-o6-4", "tp-auto-o3-5", "tp-history-o1-1", "tp-science-o6-4", "tp-sports-o3-5", "tp-coding-o1-1", "tp-motivation-o3-5", "tp-medical-o1-1", "3d-solar-panels", "tp-business-o3-5"].map((x) => pic(x)).join("");
  $("#os").innerHTML = osCards(s);
  $("#plans").innerHTML = plans(s);
  $("#steps").innerHTML = `<li><b>PC code নিন</b>SX Studio খুলে “Upgrade to Pro” চাপুন, ৮ অক্ষরের একটা কোড দেখাবে।</li>
    <li><b>৳${bn(s.price)} Send Money করুন</b><span class="num">${SHOP.bkash}</span><button class="copy" type="button" id="cp">কপি</button><br>bKash অ্যাপে Send Money বেছে নিন, তারপর TrxID লিখে রাখুন।</li>
    <li><b>মেসেজ পাঠান</b>ফর্মে নাম, PC code আর TrxID দিন, মেসেজটা ইমেইল বা <a href="${SHOP.facebook}" target="_blank" rel="noopener">Facebook</a>-এ পাঠান।</li>
    <li><b>Pro key বসান</b>টাকা হাতে মিলিয়ে দেখা হয়, তারপর আপনার key পাঠানো হয়। অ্যাপে বসালেই ${bn(s.days)} দিন চালু।</li>`;
  const copy = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
  $("#cp").onclick = async (e) => { e.target.textContent = (await copy(SHOP.bkash)) ? "কপি হয়েছে" : "নিজে লিখে নিন"; };
  const text = () => `${s.name} Pro\nনাম: ${$("#name").value.trim()}\nPC code: ${$("#pc").value.trim().toUpperCase()}\nTrxID: ${$("#trx").value.trim().toUpperCase()}\n${s.price} Tk, ${s.days} days`;
  $("#order").onsubmit = async (e) => { e.preventDefault(); $("#msg").textContent = (await copy(text())) ? "কপি হয়েছে। এবার Facebook বা ইমেইলে পেস্ট করে পাঠান।" : "কপি হয়নি, “ইমেইলে পাঠান” চাপুন।"; };
  $("#mail").onclick = (e) => { e.preventDefault(); if ($("#order").reportValidity()) location.href = `mailto:${SHOP.email}?subject=${encodeURIComponent(s.name + " Pro")}&body=${encodeURIComponent(text())}`; };
  $("#faqs").innerHTML = FAQ.map(([q, a], i) => `<details${i ? "" : " open"}><summary>${q}</summary><p>${a}</p></details>`).join("");
}

if ($("#product")) {
  const s = SOFTWARE.find((x) => x.id === new URLSearchParams(location.search).get("id")) || SOFTWARE[0];
  document.title = `${s.name} · Studio Universe`;
  $("#product").innerHTML = `<section class="band phead"><div class="in"><div><div class="n"><img src="${s.logo}" alt=""><h1>${s.name}</h1></div><p>${s.short}</p>${downloads(s)}</div><div>${s.shot ? `<img class="shot" src="${s.shot}" alt="${s.name}-র স্ক্রিন">` : pic("tp-video-o1-1")}</div></div></section>
    <section class="band"><div class="in"><h2>ভিতরে যা আছে</h2>${(s.tools || []).map((t) => `<article class="tool" id="${t.id}">${face(t)}<div><h3>${t.name}</h3><p>${t.text}</p></div></article>`).join("")}</div></section>
    <section class="band" style="padding-top:0"><div class="in"><h2>দাম</h2><div class="plans">${plans(s).replace(/<a class="btn" [^]*?<\/a>/, "")}</div></div></section>
    <section class="band" style="padding-top:0"><div class="in needs"><h2>আপনার কম্পিউটারে চলবে?</h2><dl>${s.needs.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div></section>`;
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
}
