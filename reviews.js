// The reviews on the front page: shows those the owner has allowed, and sends new ones to pro/reviews.php.
{
const $ = (s) => document.querySelector(s), API = "pro/reviews.php", box = $("#reviews"), form = $("#rv-form");
const bn = (n) => Number(n).toLocaleString("bn-BD");
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const TICK = (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${c}" d="m12 1 3 2.300 3.700-.3 1 3.600 3.100 2.100-1.400 3.500 1.400 3.500-3.100 2.100-1 3.600-3.700-.3-3 2.300-3-2.300-3.700.3-1-3.600L1.200 15.700l1.400-3.500-1.400-3.500 3.100-2.100 1-3.600 3.700.3z"/><path fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" d="m7.500 12.200 3.100 3.100 6-6.300"/></svg>`;
function card(r) {
  const c = make("article", "rv-card"), top = make("div", "rv-top"), who = make("div");
  let face;
  if (r.src) { face = make("img", "rv-face"); face.src = r.src; face.alt = ""; face.loading = "lazy"; } else face = make("span", "rv-face", [...(r.name || "?")][0]);
  const name = make("h3", "", r.name); if (r.verified || r.known) name.insertAdjacentHTML("beforeend", TICK(r.verified ? "#3b9bff" : "#16a34a"));
  who.append(name);
  if (r.verified) who.append(make("span", "rv-ok", "Verified Customer"));
  else if (r.known) who.append(make("span", "rv-ok known", "Verified"));      // the owner knows this person; it does not say that they bought
  if (r.job) who.append(make("small", "", r.job));
  const st = make("div", "rv-stars"); st.setAttribute("role", "img"); st.setAttribute("aria-label", `৫-এ ${bn(r.stars)} স্টার`);
  for (let i = 1; i <= 5; i++) st.append(make("i", i <= r.stars ? "on" : "", "★"));
  top.append(face, who); c.append(top, st, make("p", "", r.text));
  if (r.edited) c.append(make("em", "", "সম্পাদিত"));
  // the light on the card's border; it goes on where it was when the example card is made again while somebody writes
  for (const k of ["rv-glow", "rv-light"]) { const l = make("i", k); l.style.setProperty("--at", `-${Math.round(performance.now() % 6000)}ms`); c.append(l); }
  return c;
}
// a long one shows four lines and opens with a press, so that many stand beside each other in order
const fold = (list) => { for (const c of list) { const p = c.querySelector("p"); p.classList.add("short"); if (p.scrollHeight <= p.clientHeight + 2) { p.classList.remove("short"); continue; }
  const b = make("button", "rv-all", "পুরোটা পড়ুন"); b.type = "button"; b.onclick = () => { b.textContent = p.classList.toggle("short") ? "পুরোটা পড়ুন" : "ছোট করুন"; }; p.after(b); } };
const post = async (d) => { const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }); return r.json(); };

// what is allowed is shown; where the server part is missing (GitHub's copy of the page) the whole section stays away
post({ do: "list" }).then((d) => {
  if (!d.ok) return;
  box.hidden = false; $("#rv-nav").hidden = false;
  if (location.hash === "#reviews") goTo(box);
  if (!d.count) return;
  $("#rv-title").textContent = "ব্যবহারকারীরা যা বলছেন"; $("#rv-sub").textContent = `${bn(d.count)}টি রিভিউ। আপনারটাও লিখুন।`;
  const all = d.list.map((r) => card({ ...r, src: r.photo ? `${API}?photo=${r.id}` : "" })), list = $("#rv-list"), more = $("#rv-more");
  let n = 0; const next = (k) => { const l = all.slice(n, n + k); n += l.length; list.append(...l); list.hidden = false; fold(l); more.hidden = n >= all.length; }, wide = matchMedia("(min-width:941px)").matches;
  next(wide ? 8 : 5); more.onclick = () => next(wide ? 12 : 8);
}).catch(() => {});

let photo = "";
const now = () => { const f = form.elements; return { name: f.name.value.trim(), job: f.job.value.trim(), text: f.text.value.trim(), stars: Number(f.stars.value), verified: /^SXPRO-/.test(f.key.value.trim()) }; };
const show = () => { const r = now(); $("#rv-see").replaceChildren(card({ ...r, src: photo, name: r.name || "আপনার নাম", stars: r.stars, text: r.text || "আপনার লেখা এখানে দেখাবে।" })); $("#rv-left").textContent = bn(500 - form.elements.text.value.length); $("#rv-round").style.backgroundImage = photo ? `url(${photo})` : ""; $("#rv-round").classList.toggle("has", !!photo); };
form.addEventListener("input", show); show();
form.elements.photo.onchange = async (e) => {
  const file = e.target.files[0]; if (!file) return;
  try {      // only a small square leaves the visitor's device, without the place and date a phone writes into a picture
    const url = URL.createObjectURL(file), im = new Image(); im.src = url; await im.decode();
    const s = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement("canvas"); c.width = c.height = 240;
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 240, 240); x.imageSmoothingQuality = "high";
    x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) * .25, s, s, 0, 0, 240, 240);
    URL.revokeObjectURL(url); photo = c.toDataURL("image/jpeg", .88); $("#rv-pick").textContent = "ছবি বদলান"; say("");
  } catch { photo = ""; say("এই ছবিটা খোলা যাচ্ছে না। JPG বা PNG ছবি দিন।"); }
  show();
};
const say = (t, ok) => { const m = $("#rv-msg"); m.textContent = t; m.className = ok ? "ok" : ""; };
const WHY = { name: "আপনার নাম লিখুন।", stars: "কত স্টার দেবেন, বেছে নিন।", text: "আরেকটু লিখুন, অন্তত ১০ অক্ষর।", link: "নাম বা লেখায় কোনো লিংক দেওয়া যাবে না।", key: "SX Pro key-টা ঠিক নেই। ঠিক করে দিন, না হলে ঘরটা খালি রাখুন।", used: "এই SX Pro key দিয়ে আগেই একটা রিভিউ দেওয়া হয়েছে।", photo: "ছবিটা নেওয়া যাচ্ছে না। অন্য ছবি দিন।", many: "আজ অনেক রিভিউ এসেছে। কাল আবার চেষ্টা করুন।" };
form.onsubmit = async (e) => {
  e.preventDefault(); const r = now(), b = form.querySelector("[type=submit]");
  if (!r.stars) return say(WHY.stars);
  if (r.name.length < 2) return say(WHY.name);
  if (r.text.length < 10) return say(WHY.text);
  b.disabled = true; say("পাঠানো হচ্ছে…", true);
  try {
    const d = await post({ do: "add", ...r, key: form.elements.key.value.trim(), site: form.elements.site.value, photo });
    if (d.ok) { form.reset(); photo = ""; $("#rv-pick").textContent = "ছবি বাছুন"; show(); say("ধন্যবাদ! আপনার রিভিউ পৌঁছেছে। আমরা দেখে নিলেই এখানে দেখা যাবে।", true); }
    else say(WHY[d.why] || "পাঠানো যায়নি। একটু পরে আবার চেষ্টা করুন।");
  } catch { say("পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"); }
  b.disabled = false;
};
}
