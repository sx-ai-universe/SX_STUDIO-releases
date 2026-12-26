// Counts visitors for the owner (pro/visits.php): a random number that is new every day, phone or computer, and which site they came from. Nothing about the person.
{
const day = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }), ua = navigator.userAgent;
const mobile = /Mobi|Android|iPhone|iPad/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
let site = ""; try { site = new URL(document.referrer).hostname; } catch {}
const from = /FBA[NV]|Messenger|Instagram/i.test(ua) || /[?&]fbclid=/.test(location.search) || /(^|\.)(facebook|messenger|instagram|fb)\.(com|me)$/.test(site) ? "facebook"
  : /(^|\.)(youtube\.com|youtu\.be)$/.test(site) ? "youtube" : /(^|\.)google\.[a-z.]+$|googlequicksearchbox/.test(site) ? "google" : site && site !== location.hostname ? "other" : "direct";
let me = {}, off = false;
const save = () => { try { localStorage.setItem("sx-visit", JSON.stringify(me)); } catch {} };
const who = () => {
  if (me.day !== day()) try { me = JSON.parse(localStorage.getItem("sx-visit")) || {}; } catch {}
  if (me.day !== day()) { me = { day: day(), id: [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("") }; save(); }
  return me;
};
const send = async (d) => {
  if (off) return false;
  try { const r = await fetch("pro/visits.php", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: who().id, mobile, from, ...d }) }); if (r.status === 404 || r.status === 405) off = true; return r.ok; } catch { return false; }
};
const beat = async () => { if (document.visibilityState !== "visible") return; const m = who(); if (await send({ do: m.in ? "here" : "hi" }) && !m.in) { m.in = 1; save(); } };
beat(); setInterval(beat, 60000); document.addEventListener("visibilitychange", beat);
document.addEventListener("click", (e) => {
  const u = e.target.closest?.("a[href]")?.href || "", what = /\.apk$/.test(u) ? "android" : /\/releases\/download\/.*mac/i.test(u) ? "mac" : /\/releases\/download\/.*setup/i.test(u) ? "win" : /\/app\/$/.test(u) ? "phone" : "";
  if (what) send({ do: "get", what });
}, true);
}
