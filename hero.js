// The front page's film: a curved monitor in a violet 3D room; the parts of SX Studio rise out of it, one tool after the other, three seconds each. Picture and sound are one file
// (img/studio-3d.mp4, for phones studio-3d-phone.mp4, the same monitor a little closer), so every pop stays with its movement. The page is silent; only the button turns the sound on and off.
{
  const show = document.querySelector("#sky"), video = show.querySelector("video"), button = show.querySelector(".hear");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, movie = () => document.querySelector("#film video");
  const Ctx = window.AudioContext || window.webkitAudioContext, ctx = Ctx ? (window.heroCtx ||= new Ctx()) : null; // also for the counting numbers further down (app.js)
  const big = matchMedia("(min-width:941px)"), film = () => { const k = big.matches ? "" : "-phone", s = `img/studio-3d${k}.mp4?v=9`; if (video.getAttribute("src") !== s) { video.poster = `img/studio-3d${k}.webp?v=9`; video.src = s; } update(); };
  let want = false, seen = true; window.heroQuiet = true;   // silent until the visitor presses the button (the owner's wish)

  const label = () => {
    const on = want;
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4.500v-15L7 9z"/><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" d="${on ? "M15.500 9a4.500 4.500 0 0 1 0 6M18.300 6a8.500 8.500 0 0 1 0 12" : "M16 9.500l5 5M21 9.500l-5 5"}"/></svg>${on ? "সাউন্ড বন্ধ" : "সাউন্ড শুনুন"}`;
  };
  // never two sounds at once: silent while the big film further down plays
  const quiet = () => !want || (movie() && !movie().paused);
  const update = () => {
    label();
    video.muted = quiet();
    if (calm) return;
    if (seen && !document.hidden) video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
    else video.pause();
  };

  show.classList.add("on"); big.addEventListener("change", film);
  if (calm) { button.remove(); film(); }
  else {
    label(); film();
    button.onclick = () => { want = !want; window.heroQuiet = !want; ctx?.resume(); update(); };
    document.addEventListener("film", update);
    document.addEventListener("visibilitychange", update);
    new IntersectionObserver((all) => { seen = all[all.length - 1].isIntersecting; update(); }, { threshold: 0.15 }).observe(video);
  }
}
