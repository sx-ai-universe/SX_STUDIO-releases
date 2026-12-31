// Runs before the first picture of a page, so that nothing in the menu moves afterwards.
// the offer: until its last second the price now, beside it the price that comes; afterwards that price by itself
for (const s of SOFTWARE) if (s.offer && Date.now() >= Date.parse(s.offer.ends)) { s.price = s.offer.next; s.usdt = s.offer.usdt; s.offer = null; if (s.was <= s.price) s.was = 0; }
function menuFirst() {
  // the yellow button of the menu says it too, on every page: how much less, and the last day
  for (const s of SOFTWARE.filter((x) => x.offer).slice(0, 1)) document.querySelector("header .btn").insertAdjacentHTML("beforeend", `<small><mark>${Math.floor((1 - s.price / s.was) * 100).toLocaleString("bn-BD")}% ছাড়</mark><span>${new Date(Date.parse(s.offer.ends) - 1000).toLocaleDateString("bn-BD", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" })} পর্যন্ত</span></small>`);
  // the reviews' link: only where the server part is (not on GitHub's copy of the page); reviews.js decides about the section itself
  if (/(^|\.)sxstudiouniverse\.com$/.test(location.hostname)) { const n = document.querySelector("#rv-nav"); if (n) n.hidden = false; }
}
