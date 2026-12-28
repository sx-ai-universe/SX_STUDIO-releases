// The film about SX Studio and its player. Nothing is loaded before the visitor comes near it; then the video comes in pieces of 4 seconds,
// in the quality that the connection can carry (master.m3u8: 480, 720, 1080). iPhone and Safari play such a list themselves, the others with hls.js.
{
  const box = document.querySelector("#film");
  // until the end of 2026 the film with the offer (video/d), from 1 January 2027 the one without a price (video/e); the date is the same as in data.js
  const OFFER = Date.now() < Date.parse("2027-01-01T00:00:00+06:00"), DIR = OFFER ? "video/d" : "video/e";
  const FILM = `${DIR}/master.m3u8`, V = "4", END = OFFER ? 756.41 : 728.11;
  const PARTS = OFFER ? [[0, "এক নজরে"], [65.5, "ডাউনলোড ও ইনস্টল"], [102.5, "ড্যাশবোর্ড"], [140, "ক্যাপশন স্টুডিও"], [293.8, "YouTube Thumbnail"], [386.2, "ফাঁকা অংশ কাটা"], [428.8, "সাউন্ড ঠিক করা"], [457.9, "৩,৫০০ সাউন্ড ইফেক্ট"], [472.9, "৯,৫০০ মোশন গ্রাফিক্স"], [526.6, "কালার"], [541.5, "SX AI"], [619.4, "এক্সপোর্ট"], [633.7, "ফোনে চালানো"], [642, "ফ্রি আর Pro"], [684, "এই বছরের অফার"]]
    : [[0, "এক নজরে"], [65.5, "ডাউনলোড ও ইনস্টল"], [102.5, "ড্যাশবোর্ড"], [140, "ক্যাপশন স্টুডিও"], [293.8, "YouTube Thumbnail"], [382.6, "ফাঁকা অংশ কাটা"], [425.1, "সাউন্ড ঠিক করা"], [454.2, "৩,৫০০ সাউন্ড ইফেক্ট"], [469.2, "৯,৫০০ মোশন গ্রাফিক্স"], [522.9, "কালার"], [537.8, "SX AI"], [615.6, "এক্সপোর্ট"], [630, "ফোনে চালানো"], [638.2, "ফ্রি আর Pro"]];
  const bn = (s) => String(s).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
  const time = (s) => bn(`${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`);
  const I = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICON = {
    play: I('<path d="M7 4.200v15.600L20 12z" fill="currentColor"/>'), pause: I('<path d="M6 4.500h4v15H6zM14 4.500h4v15h-4z" fill="currentColor"/>'), again: I('<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4.500 3.500v4.300h4.300"/>'),
    loud: I('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'), quiet: I('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="m16 9.500 5 5m0-5-5 5"/>'),
    gear: I('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M5.600 18.400l2.200-2.200M16.200 7.800l2.200-2.200"/>'),
    big: I('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'), small: I('<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>'),
  };
  box.innerHTML = `<div class="player" tabindex="-1"><video playsinline preload="none" poster="video/poster.webp?v=${V}"></video>
    <div class="spin" hidden></div><div class="jump" aria-hidden="true"></div>
    <button class="start" type="button" aria-label="ভিডিওটা চালান">${ICON.play}</button><span class="len">${time(END)} মিনিট</span>
    <p class="fail" role="alert" hidden>ভিডিওটা চালানো গেল না। ইন্টারনেট দেখে <button type="button">আবার চেষ্টা করুন</button></p>
    <div class="ctl"><div class="seek" role="slider" tabindex="0" aria-label="ভিডিওর সময়" aria-valuemin="0" aria-valuemax="${Math.floor(END)}" aria-valuenow="0"><div class="rail"><i class="got"></i><i class="now"></i>${PARTS.slice(1).map((p) => `<u style="left:${p[0] / END * 100}%"></u>`).join("")}</div><b></b><div class="peek"><span></span><em></em></div></div>
      <div class="f-keys"><button type="button" class="k-play" aria-label="চালান">${ICON.play}</button><button type="button" class="k-mute" aria-label="শব্দ বন্ধ">${ICON.loud}</button><input class="vol" type="range" min="0" max="1" step=".05" value="1" aria-label="শব্দের জোর"><span class="f-clock">${time(0)} / ${time(END)}</span><span class="f-part"></span>
      <button type="button" class="k-set" aria-label="মান ও গতি" aria-expanded="false">${ICON.gear}</button><button type="button" class="k-full" aria-label="পুরো পর্দা">${ICON.big}</button></div></div>
    <div class="menu" hidden></div></div>
    <ol class="parts" aria-label="ভিডিওর অংশগুলো">${PARTS.map((p, i) => `<li><button type="button" data-i="${i}"><span>${time(p[0])}</span>${p[1]}</button></li>`).join("")}</ol>`;
  const $ = (s) => box.querySelector(s), P = $(".player"), v = $("video"), seek = $(".seek"), menu = $(".menu"), peek = $(".peek"), list = [...box.querySelectorAll(".parts button")];
  let hls, ready, started = false, dragging = false, hide, want = null, rate = 1, quality = -1;

  // ── the film itself ──
  const script = () => ready ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = `video/hls.js?v=${V}`; s.onload = ok; s.onerror = () => { ready = null; s.remove(); no(); }; document.head.append(s); });
  const own = () => v.canPlayType("application/vnd.apple.mpegurl") && (!("MediaSource" in window) || /^((?!chrome|android|crios|edg).)*safari/i.test(navigator.userAgent));
  const fail = () => { $(".fail").hidden = false; P.classList.remove("busy"); $(".spin").hidden = true; };
  async function load() {
    if (own()) { v.src = `${FILM}?v=${V}`; return; }
    await script();
    if (!Hls.isSupported()) throw 0;
    let mended = 0;
    hls = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 40, maxMaxBufferLength: 90, backBufferLength: 60, abrEwmaDefaultEstimate: 2500000 });
    hls.on(Hls.Events.ERROR, (_, e) => { if (!e.fatal) return; if (e.type === "mediaError" && mended++ < 3) hls.recoverMediaError(); else { hls.destroy(); hls = null; started = false; want = v.currentTime || want; fail(); } });
    hls.loadSource(`${FILM}?v=${V}`); hls.attachMedia(v);
  }
  async function start(at = null) {
    if (at !== null) want = at;
    $(".fail").hidden = true;
    if (!started) {
      started = true; P.classList.add("on"); $(".spin").hidden = false;
      try { await load(); } catch { started = false; fail(); return; }
      v.playbackRate = v.defaultPlaybackRate = rate;
    }
    if (want !== null) { const t = want; if (v.readyState) { v.currentTime = t; want = null; } else v.addEventListener("loadedmetadata", () => { v.currentTime = t; want = null; }, { once: true }); }
    v.play().catch((e) => { if (e.name === "NotAllowedError") wake(); });
  }
  const toggle = () => { if (!started) start(); else if (v.ended) start(0); else if (v.paused) v.play().catch(() => {}); else v.pause(); };
  const go = (t) => { t = Math.max(0, Math.min(END - 0.2, t)); if (!started) start(t); else { v.currentTime = t; draw(); } };

  // ── what is shown ──
  const now = () => want ?? v.currentTime, partAt = (t) => PARTS.findLastIndex ? PARTS.findLastIndex((p) => t >= p[0] - 0.05) : PARTS.filter((p) => t >= p[0] - 0.05).length - 1;
  let shown = -1;
  function draw() {
    const t = now(), k = Math.min(1, t / END), i = partAt(t);
    seek.style.setProperty("--k", k); $(".f-clock").textContent = `${time(t)} / ${time(END)}`;
    seek.setAttribute("aria-valuenow", Math.floor(t)); seek.setAttribute("aria-valuetext", `${time(t)}, ${PARTS[i][1]}`);
    let end = 0; for (let j = 0; j < v.buffered.length; j++) if (v.buffered.start(j) <= t + 0.5) end = Math.max(end, v.buffered.end(j));
    seek.style.setProperty("--g", Math.min(1, end / END));
    if (i !== shown && started) {
      shown = i; $(".f-part").textContent = PARTS[i][1]; list.forEach((b, j) => b.toggleAttribute("aria-current", j === i));
      const ol = $(".parts"), li = list[i].parentNode; ol.scrollTo({ top: li.offsetTop - ol.clientHeight / 2 + li.clientHeight / 2, left: li.offsetLeft - ol.clientWidth / 2 + li.clientWidth / 2, behavior: "smooth" });
    }
  }
  const state = () => {
    const stopped = v.paused || v.ended; P.classList.toggle("stopped", stopped); const b = $(".k-play");
    b.innerHTML = v.ended ? ICON.again : stopped ? ICON.play : ICON.pause; b.setAttribute("aria-label", stopped ? "চালান" : "থামান"); wake();
  };
  function wake() { P.classList.add("awake"); clearTimeout(hide); if (!v.paused && menu.hidden && !dragging) hide = setTimeout(() => P.classList.remove("awake"), 2600); }
  // smooth: the line moves with every picture, not four times a second
  const run = () => { if (!dragging) draw(); if (!v.paused && !v.ended) requestAnimationFrame(run); };
  v.addEventListener("play", () => { document.dispatchEvent(new Event("film")); state(); requestAnimationFrame(run); });
  for (const e of ["pause", "ended"]) v.addEventListener(e, () => { state(); document.dispatchEvent(new Event("film")); });
  for (const e of ["seeked", "progress"]) v.addEventListener(e, () => dragging || draw());
  let slow; const busy = (on) => { clearTimeout(slow); if (on) slow = setTimeout(() => { $(".spin").hidden = false; }, 250); else $(".spin").hidden = true; };
  for (const e of ["waiting", "seeking"]) v.addEventListener(e, () => busy(true)); for (const e of ["playing", "canplay", "seeked"]) v.addEventListener(e, () => busy(false));
  v.addEventListener("error", () => { if (!hls && v.error && v.src) { want = v.currentTime; started = false; fail(); } });

  // ── mouse, finger, keys ──
  $(".start").onclick = () => { start(); P.focus({ preventScroll: true }); }; $(".k-play").onclick = toggle; $(".fail button").onclick = () => start();
  let tap = 0, one;
  v.addEventListener("click", (e) => {
    if (!menu.hidden) return shut();
    if (e.pointerType !== "touch") { if (e.detail === 2) { toggle(); full(); } else toggle(); return; }
    const r = v.getBoundingClientRect(), side = (e.clientX - r.left) / r.width, twice = e.timeStamp - tap < 320; tap = e.timeStamp;
    if (twice && (side < .36 || side > .64)) { clearTimeout(one); hop(side < .5 ? -10 : 10); return; }
    clearTimeout(one); const was = P.classList.contains("awake"); one = setTimeout(() => { if (was && !v.paused) P.classList.remove("awake"); else wake(); }, twice ? 0 : 220);
  });
  function hop(s) { go(now() + s); const j = $(".jump"); j.textContent = s < 0 ? `− ${bn(-s)} সেকেন্ড` : `+ ${bn(s)} সেকেন্ড`; j.className = "jump"; void j.offsetWidth; j.className = `jump ${s < 0 ? "l" : "r"}`; wake(); }
  P.addEventListener("pointermove", (e) => e.pointerType !== "touch" && wake()); P.addEventListener("focusin", wake);
  P.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch" && !v.paused && menu.hidden && !dragging) P.classList.remove("awake"); });
  const spot = (e) => { const r = $(".rail").getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
  const look = (k) => { const n = Math.min(Math.floor(END / 5), Math.floor(k * END / 5)), t = k * END; peek.style.setProperty("--p", k); peek.firstChild.style.backgroundImage = `url(${DIR}/peek.webp?v=${V})`; peek.firstChild.style.backgroundPosition = `${(n % 16) / 15 * 100}% ${Math.floor(n / 16) / 9 * 100}%`; peek.lastChild.textContent = `${time(t)} · ${PARTS[partAt(t)][1]}`; };
  seek.addEventListener("pointerdown", (e) => { if (e.button) return; dragging = true; seek.setPointerCapture(e.pointerId); seek.classList.add("drag"); const k = spot(e); seek.style.setProperty("--k", k); look(k); e.preventDefault(); seek.focus({ preventScroll: true }); });
  seek.addEventListener("pointermove", (e) => { const k = spot(e); look(k); if (dragging) seek.style.setProperty("--k", k); });
  const drop = (e) => { if (!dragging) return; dragging = false; seek.classList.remove("drag"); if (e.type === "pointerup") go(spot(e) * END); else draw(); wake(); };
  seek.addEventListener("pointerup", drop); seek.addEventListener("pointercancel", drop);
  const mute = (m) => { v.muted = m; }; $(".k-mute").onclick = () => { if (!v.muted && !v.volume) v.volume = 1; else mute(!v.muted); };
  $(".vol").oninput = (e) => { v.volume = +e.target.value; mute(!v.volume); };
  v.addEventListener("volumechange", () => { const off = v.muted || !v.volume, b = $(".k-mute"); b.innerHTML = off ? ICON.quiet : ICON.loud; b.setAttribute("aria-label", off ? "শব্দ চালু" : "শব্দ বন্ধ"); $(".vol").value = off ? 0 : v.volume; $(".vol").style.setProperty("--k", off ? 0 : v.volume); });
  const isFull = () => document.fullscreenElement === P || document.webkitFullscreenElement === P;
  function full() {
    if (isFull()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    if (P.requestFullscreen) P.requestFullscreen().then(() => screen.orientation?.lock?.("landscape").catch(() => {})).catch(() => {}); else if (P.webkitRequestFullscreen) P.webkitRequestFullscreen(); else if (v.webkitEnterFullscreen) { if (started) v.webkitEnterFullscreen(); else start(); }
  }
  $(".k-full").onclick = full;
  for (const e of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(e, () => { P.classList.toggle("full", isFull()); $(".k-full").innerHTML = isFull() ? ICON.small : ICON.big; $(".k-full").setAttribute("aria-label", isFull() ? "ছোট করুন" : "পুরো পর্দা"); });
  P.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches(".vol")) return;
    const on = e.target.closest("button"), k = e.key.toLowerCase();
    if (k === "escape" && !menu.hidden) { shut(); $(".k-set").focus(); return; }
    if ((k === " " || k === "enter") && on) return;
    const act = { " ": toggle, k: toggle, arrowleft: () => hop(-5), arrowright: () => hop(5), j: () => hop(-10), l: () => hop(10), m: () => mute(!v.muted), f: full, home: () => go(0), arrowup: () => { mute(false); v.volume = Math.min(1, v.volume + .1); }, arrowdown: () => { v.volume = Math.max(0, v.volume - .1); } }[k];
    if (act && (started || k === " " || k === "k" || k === "f")) { e.preventDefault(); act(); wake(); }
  });
  list.forEach((b) => { b.onclick = () => { start(PARTS[b.dataset.i][0]); draw(); const r = P.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .5) P.scrollIntoView({ behavior: "smooth", block: "center" }); }; });

  // ── quality and speed ──
  const shut = () => { menu.hidden = true; $(".k-set").setAttribute("aria-expanded", "false"); wake(); };
  function open() {
    const row = (name, all, is, what) => `<div role="group" aria-label="${name}"><b>${name}</b>${all.map(([x, l]) => `<button type="button" data-${what}="${x}" aria-pressed="${x === is}">${l}</button>`).join("")}</div>`;
    const lv = hls?.levels?.length ? [[-1, "অটো"], ...hls.levels.map((l, i) => [i, bn(l.height) + "p"]).reverse()] : null;
    menu.innerHTML = (lv ? row("মান", lv, quality, "q") : "") + row("গতি", [[0.75, "০.৭৫×"], [1, "১×"], [1.25, "১.২৫×"], [1.5, "১.৫×"], [2, "২×"]], rate, "r");
    menu.hidden = false; $(".k-set").setAttribute("aria-expanded", "true"); wake();
  }
  $(".k-set").onclick = () => menu.hidden ? open() : shut();
  menu.onclick = (e) => {
    const { q, r } = e.target.dataset; if (q === undefined && r === undefined) return;
    if (r) { rate = +r; v.playbackRate = v.defaultPlaybackRate = rate; }
    if (q) { quality = +q; hls.autoLevelCapping = -1; hls.config.capLevelToPlayerSize = quality < 0; if (quality < 0) hls.nextLevel = -1; else hls.nextLevel = quality; }
    shut();
  };
  document.addEventListener("pointerdown", (e) => { if (!menu.hidden && !e.target.closest(".menu,.k-set")) shut(); });

  // near the film: get the engine and the small pictures, so that it starts at the first press
  new IntersectionObserver((all, me) => { if (!all.some((e) => e.isIntersecting)) return; me.disconnect(); if (!own()) script().catch(() => {}); new Image().src = `${DIR}/peek.webp?v=${V}`; }, { rootMargin: "200px" }).observe(P);
  // far away from it the film stops by itself, unless it is on the whole screen or in its own small window
  document.querySelector(".yt")?.addEventListener("click", () => v.pause()); // it goes on over there, not in both
  new IntersectionObserver((all) => { if (!all[all.length - 1].isIntersecting && !v.paused && !isFull() && document.pictureInPictureElement !== v) v.pause(); }).observe(P);
  draw(); P.classList.add("stopped");
}
