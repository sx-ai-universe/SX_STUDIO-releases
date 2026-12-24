// The front page's circle of moving designs and their sounds.
// Every hero-*-beat.webp is one round of 6.4 s and the designs begin 0.8 s after each other; hero-sound.mp3 is the same round
// (with 0.2 s more on both sides), so pictures and sound started together stay together.
{
  const sky = document.querySelector("#sky"), BEFORE = 0.2, ROUND = 6.4;
  // four cards in the corners, four round ones between them. Name, width %, angle from the top, distance from the middle %
  // (earlier sets are kept as the git tags hero-money-video, hero-first-day and hero-silent)
  const around = [["coins", 19, 0, 38], ["timeline", 33, 47, 42], ["colour", 16, 90, 38], ["gold", 32, 133, 42], ["export", 15, 180, 37], ["savings", 32, 227, 42], ["bell", 20, 270, 38], ["player", 31, 313, 42]];
  sky.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".35"><circle cx="50" cy="50" r="18"/><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="48"/></g><g fill="#ffd02e"><circle class="run" cx="50" cy="32" r="1"/><g class="run back"><circle cx="50" cy="2" r="1.300"/><circle cx="50" cy="98" r="1.300"/></g></g></svg>
    <img class="sun" src="${SOFTWARE[0].logo}" alt="">` + around.map(([id, w, deg, far], i) => { const a = (deg * Math.PI) / 180; return `<img src="img/hero-${id}.webp" alt="" style="left:${(50 + far * Math.sin(a)).toFixed(2)}%;top:${(50 - far * Math.cos(a)).toFixed(2)}%;width:${w}%;animation-delay:${-i * 1.1}s">`; }).join("");

  // the still pictures are there at once; when the page is ready they are changed for the playing ones
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  // fetched at once; the sound first, because it is small and never waits for the pictures
  const bytes = fetch("img/hero-sound.mp3", { priority: "high" }).then((r) => r.arrayBuffer());
  const early = Promise.all(around.map(([id]) => fetch(`img/hero-${id}-beat.webp`, { priority: "low" }).then((r) => r.blob())));
  (async () => {
    const pics = [...sky.querySelectorAll("img:not(.sun)")];
    let files = null, old = [];
    // a new address makes the browser play a picture from its first moment, so all eight begin together
    const ready = async () => {
      const urls = files.map((f) => URL.createObjectURL(f));
      await Promise.all(urls.map((u) => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); }));
      return urls;
    };
    const show = (urls) => { pics.forEach((el, i) => { el.src = urls[i]; }); old.forEach((u) => URL.revokeObjectURL(u)); old = urls; };

    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { files = await early; show(await ready()); return; }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "hear";
    sky.append(button);
    const ctx = (window.heroCtx ||= new Ctx()), loud = ctx.createGain();
    loud.connect(ctx.destination);
    let want = true, seen = true, waiting = !!window.introDone, sound = null, playing = null, busy = false, began = 0;
    // on by itself whenever the page is opened; the button turns it off until the page is opened again
    const label = () => {
      const on = want && ctx.state === "running";
      button.classList.toggle("wait", want && !on);
      button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4.500v-15L7 9z"/><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" d="${on ? "M15.500 9a4.500 4.500 0 0 1 0 6M18.300 6a8.500 8.500 0 0 1 0 12" : "M16 9.500l5 5M21 9.500l-5 5"}"/></svg>${on ? "সাউন্ড বন্ধ" : "সাউন্ড শুনুন"}`;
    };
    // plays only when it is wanted, allowed by the browser and the circle is on the screen
    const update = async () => {
      label();
      const should = () => want && seen && !waiting && !document.hidden && ctx.state === "running";
      if (!should()) {
        if (playing) { loud.gain.setTargetAtTime(0, ctx.currentTime, 0.05); playing.stop(ctx.currentTime + 0.3); playing = null; }
        return;
      }
      if (playing || busy) return;
      busy = true;
      try {
        sound ||= await bytes.then((b) => ctx.decodeAudioData(b.slice(0)));
        const urls = files && await ready();
        if (urls) { show(urls); await new Promise((done) => requestAnimationFrame(done)); }
        if (should()) {
          playing = ctx.createBufferSource();
          Object.assign(playing, { buffer: sound, loop: true, loopStart: BEFORE, loopEnd: BEFORE + ROUND });
          playing.connect(loud);
          loud.gain.cancelScheduledValues(ctx.currentTime);
          loud.gain.setValueAtTime(0.7, ctx.currentTime);
          playing.start(0, BEFORE);
          began = ctx.currentTime;
        }
      } finally { busy = false; }
      if (playing && !should()) update();
    };
    window.introDone?.then(() => { waiting = false; update(); }); // first the numbers that fall from the sky (intro.js)
    ctx.onstatechange = update;
    new IntersectionObserver((all) => { seen = all[all.length - 1].isIntersecting; update(); }, { threshold: 0.3 }).observe(sky);
    document.addEventListener("visibilitychange", update);
    // where the browser allows it the sound is on at once; most keep a page silent until the first click, tap or key, anywhere on it, and that starts it
    const first = (e) => { if (ctx.state !== "running" && !button.contains(e.target)) ctx.resume(); };
    for (const k of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) addEventListener(k, first, { passive: true });
    button.onclick = () => {
      want = !(want && ctx.state === "running");
      window.heroQuiet = !want; // also for the counting numbers further down (app.js)
      if (want) ctx.resume().then(update);
      update();
    };
    update();

    // the pictures come later than the sound on a slow line: then they join in when its next round begins
    files = await early;
    const urls = await ready();
    while (busy) await new Promise((r) => setTimeout(r, 30));
    const now = playing;
    if (now) await new Promise((r) => setTimeout(r, (ROUND - ((ctx.currentTime - began) % ROUND)) * 1000));
    if (now === playing && !busy) show(urls);
    else if (!old.length) show(urls);
  })();
  }
}
