// First one button, "প্রবেশ করুন", with the running page in a light shadow behind it: browsers allow sound only after a click, so everybody hears the slams.
// Then: ৯,৫০০ falls from the sky with little designs, bounces once, then ৩,৫০০ with the sounds. All of it over the page, which is already running, in about two seconds.
// intro-loud.mp3 is made for the same moments (0.38 s and 1 s). Loaded at the top of the page, so that the page is not seen first.
{
  const FALL = 0.38, SECOND = 1, LEAVE = 1.95, BACK = 0.3, PICTURES = 28;
  const from = performance.getEntriesByType("navigation")[0]?.type;
  // from another page of this site? The server's own check page also sends its visitors here, with this very address as the page before,
  // so the address alone says nothing: only software.html, about.html, or a front page that was already seen in this tab
  let seen = false;
  try { seen = !!sessionStorage.introSeen; } catch { /* nothing is remembered here */ }
  const inside = from !== "reload" && document.referrer.startsWith(location.origin + "/") && (seen || /\/(software|about)\.html/.test(document.referrer));

  // not for people who asked for calm, came from another page of this site, or opened a link to one part of the page
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !inside && from !== "back_forward" && !location.hash) window.introDone = new Promise((done) => {
    const box = document.createElement("div");
    box.className = "intro";
    box.innerHTML = `<div class="stage" aria-hidden="true"><div class="slab"><b>৯,৫০০</b><span>মোশন গ্রাফিক্স</span></div><div class="slab two"><b>৩,৫০০</b><span>সাউন্ড ইফেক্ট</span></div></div><div class="gate"><button type="button">প্রবেশ করুন</button></div><button type="button" class="skip">এড়িয়ে যান</button>`;
    document.documentElement.append(box);
    // the page behind is seen but stays where it is until the button is pressed (its scroll bar too, so nothing jumps)
    for (const k of ["wheel", "touchmove"]) box.addEventListener(k, (e) => { if (!begun) e.preventDefault(); }, { passive: false });
    const stage = box.firstChild, [one, two] = stage.children;

    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = Ctx ? (window.heroCtx = new Ctx()) : null;
    let sound = null, playing = null, begun = 0, leaving = 0, over = false, last = 0;
    if (ctx) fetch("img/intro-loud.mp3").then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((s) => { sound = s; hear(); }).catch(() => {});
    // joins in at the right moment when the browser allows sound only after a click
    const hear = () => {
      const at = (performance.now() - begun) / 1000;
      if (playing || over || leaving || !sound || !begun || ctx.state !== "running" || at > sound.duration) return;
      playing = ctx.createBufferSource();
      playing.buffer = sound;
      playing.connect(ctx.destination);
      playing.start(0, at);
    };
    ctx?.addEventListener("statechange", hear);
    const wake = () => { if (ctx && ctx.state !== "running") ctx.resume(); };
    const GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"], AWAY = ["wheel", "touchmove"];

    const end = () => {
      if (over) return;
      over = true;
      try { playing?.stop(); } catch { /* it had ended */ }
      for (const k of GESTURES) removeEventListener(k, wake);
      for (const k of AWAY) removeEventListener(k, leave);
      removeEventListener("keydown", escape);
      box.remove();
      done();
    };
    const leave = () => { if (!leaving && begun) { leaving = performance.now(); box.classList.add("gone"); } };
    const escape = (e) => { if (e.key === "Escape") { if (begun) leave(); else end(); } };
    for (const k of GESTURES) addEventListener(k, wake, { passive: true });
    for (const k of AWAY) addEventListener(k, leave, { passive: true });
    addEventListener("keydown", escape);
    box.lastChild.onclick = () => { try { playing?.stop(); } catch { /* it had ended */ } leave(); };

    const NOTES = ["M9 18V6l10-2v11M9 18a2.500 2.500 0 1 1-2.500-2.500H9M19 15a2.500 2.500 0 1 1-2.500-2.500H19", "M4 10v4h3l5 4V6L7 10zM15.500 9.500a3.500 3.500 0 0 1 0 5M18 7a7 7 0 0 1 0 10", "M4 11v2M8 8v8M12 5v14M16 8v8M20 11v2", "M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10.500 20.500h3"];
    const COLOURS = ["#ffd02e", "#ff5c8a", "#22d3ee", "#34d399", "#fff"];
    const start = () => {
      if (over) return;
      const W = innerWidth, H = innerHeight, wide = W > 700, R = Math.random;
      const size = wide ? Math.min(W * 0.138, H * 0.34) : Math.min(W * 0.31, H * 0.2);
      stage.style.fontSize = `${size}px`;
      const slabs = [one, two].map((el, i) => ({ el, w: el.offsetWidth, h: el.offsetHeight, at: i ? SECOND : FALL, hit: 0 }));
      const ground = H * (wide ? 0.66 : 0.74);
      slabs[0].x = W * (wide ? 0.27 : 0.5); slabs[1].x = W * (wide ? 0.73 : 0.5);
      slabs[0].y = ground; slabs[1].y = wide ? ground : ground - slabs[0].h - size * 0.12;

      const small = Math.max(46, Math.min(92, W * 0.062)), bits = [];
      const bit = (el, begin, k, x) => { stage.append(el); bits.push({ el, begin, x, y: -small * (1.5 + R() * 3), vx: (R() - 0.5) * 140, vy: 1300 + R() * 600, a: (R() - 0.5) * 90, va: (R() - 0.5) * 420, k, floor: ground + small * 0.55 + R() * Math.max(20, H - ground - small * 1.1) }); };
      const some = wide ? PICTURES : 18;
      for (let i = 0; i < some; i++) {
        const el = document.createElement("i");
        el.style.cssText = `width:${small}px;height:${small}px;background:url(img/intro-fall.webp) ${-((i * 5) % PICTURES) * small}px 0/${PICTURES * small}px ${small}px`;
        bit(el, 0.02 + R() * 0.4, 1, W * (0.04 + (0.92 * (i + R() * 0.8)) / some));
      }
      for (let i = 0; i < (wide ? 16 : 10); i++) {
        const el = document.createElement("i"), s = small * 0.62;
        el.className = "note";
        el.style.cssText = `width:${s}px;height:${s}px;background:${COLOURS[i % 5]}`;
        el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#1c0b45" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${NOTES[i % 4]}"/></svg>`;
        bit(el, SECOND - 0.35 + R() * 0.35, 0.62, W * (0.05 + (0.9 * (i + R())) / (wide ? 16 : 10)));
      }
      bits.sort((p, q) => p.floor - q.floor).forEach((b, i) => { b.el.style.zIndex = 5 + i; });

      const slam = (s) => {
        s.hit = 1;
        const wave = document.createElement("u");
        wave.style.cssText = `left:${s.x}px;top:${s.y}px;width:${s.w}px`;
        stage.append(wave);
        // everything that lies there already jumps
        for (const b of bits) if (b.rest) { const near = Math.max(0.35, 1 - Math.abs(b.x - s.x) / W); b.rest = false; b.vy = -(520 + R() * 520) * near; b.va = (R() - 0.5) * 500; b.vx = (R() - 0.5) * 160; }
      };
      begun = last = performance.now();
      hear();
      const frame = (now) => {
        if (over) return;
        const t = (now - begun) / 1000, dt = Math.min(0.033, (now - last) / 1000), out = leaving ? (now - leaving) / 1000 : 0;
        last = now;
        if (t > LEAVE) leave();
        const drop = 4200 * out * out;
        let shake = 0;
        for (const s of slabs) {
          const high = s.y + s.h * 0.4, k = t - s.at;       // begins far above the screen
          let up = 0, squash = 0;
          if (k < 0) up = k < -FALL ? high * 2 : high * (1 - ((k + FALL) / FALL) ** 2);
          else {
            if (!s.hit) slam(s);
            const v = (2 * high * BACK) / FALL, g = (2 * high) / FALL ** 2, air = (2 * v) / g; // one bounce back up
            if (k < air) up = v * k - (g * k * k) / 2;
            squash = 0.2 * Math.exp(-k * 14) + (k > air ? 0.1 * Math.exp(-(k - air) * 16) : 0);
            shake += 16 * Math.exp(-k * 7) + (k > air ? 5 * Math.exp(-(k - air) * 9) : 0);
          }
          s.el.style.transform = `translate(${s.x - s.w / 2}px,${s.y - s.h - up + drop}px) scale(${1 + squash * 0.5},${1 - squash})`;
        }
        for (const b of bits) {
          if (t < b.begin) continue;
          if (!b.rest && !out) {
            b.vy += 5600 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.a += b.va * dt;
            const low = b.floor - small * b.k;
            if (b.y > low) {
              b.y = low;
              if (b.vy < 260) { b.rest = true; b.va = 0; } else { b.vy *= -0.42; b.vx *= 0.7; b.va *= -0.5; }
            }
          }
          if (b.rest) { const flat = Math.round(b.a / 360) * 360; b.a += (flat + Math.sign(b.a - flat) * Math.min(14, Math.abs(b.a - flat)) - b.a) * Math.min(1, dt * 14); }
          b.el.style.transform = `translate(${b.x - (small * b.k) / 2}px,${b.y + drop * (0.7 + (b.floor / H) * 0.5)}px) rotate(${b.a}deg)`;
        }
        stage.style.transform = shake > 0.3 && !out ? `translate(${Math.sin(t * 91) * shake * 0.4}px,${Math.cos(t * 77) * shake}px)` : "";
        if (out > 0.6) end(); else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    const pictures = new Image();
    pictures.src = "img/intro-fall.webp";
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const ready = Promise.all([pictures.decode().catch(() => {}), document.fonts.load('800 90px "Anek Bangla"', "৯৫").catch(() => {})]);
    const gate = box.querySelector(".gate"), enter = gate.lastChild;
    enter.onclick = () => {
      enter.onclick = null;
      try { sessionStorage.introSeen = 1; } catch { /* nothing is remembered here */ }
      wake();
      box.classList.add("falling");
      setTimeout(end, 8000); // whatever happens, the page is never kept away
      // the letters and the little pictures first, but never longer than a moment
      Promise.race([ready, wait(1500)]).then(() => requestAnimationFrame(start));
    };
    enter.focus({ preventScroll: true });
  });
}
