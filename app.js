{
const D = window.LIONS, API = String(window.LIONS_API_URL || "").trim();
const DEMO = !API && new URLSearchParams(location.search).has("demo");
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const peso = n => "\u20b1" + Number(n).toLocaleString("en-PH", { maximumFractionDigits: 2 });
const yes = v => /^(yes|true|1)$/i.test(String(v ?? "").trim());
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

let S = { ...D.settings }, ship = D.shipping, pays = D.payments, items = [], state = API ? "loading" : "ready";
let cart = store.get("lions-cart", {}), filter = "All", note = "", fam = "Sweet", order = null, form = store.get("lions-form", {});
const PH = window.PH || {}, ZONES = ["Metro Manila", "Luzon", "Visayas", "Mindanao"];
let T = Object.fromEntries(D.thanks);
if (!cart || typeof cart !== "object") cart = {};

/* ---------- data ---------- */
const safeUrl = u => { try { const x = new URL(String(u), location.href); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; } };
const imageUrl = u => { u = String(u || "").trim(); const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)([\w-]+)/); return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200` : safeUrl(u); };
function prep(p) {
  const own = (D.photos[p.id] || []).map((d, i) => ({ src: `img/${p.id}-${i + 1}.webp`, small: `img/${p.id}-${i + 1}-s.webp`, w: d[0], h: d[1] }));
  const extra = p.image ? [{ src: imageUrl(p.image), small: imageUrl(p.image), w: 1000, h: 1000 }] : [];
  const pics = [...extra, ...own].filter(x => x.src);
  const color = /^#[0-9a-f]{6}$/i.test(p.color || "") ? p.color : D.stages[p.id] || "#8d7a6b";
  const num = v => v === "" || v == null || isNaN(v) ? null : Number(v);
  const price = num(p.price), stock = num(p.stock);
  return { ...p, pics: pics.length ? pics : [{ src: "img/lion-dark.svg", small: "img/lion-dark.svg", w: 64, h: 64 }], color, price: price > 0 ? price : null, stock, out: stock !== null && stock <= 0, notes: [p.top, p.heart, p.base].map(x => String(x || "")) };
}
function load(cfg) {
  if (cfg) { S = { ...S, ...cfg.settings }; ship = cfg.shipping; pays = cfg.payments || pays; T = { ...T, ...cfg.thanks }; }
  items = (cfg ? cfg.products : D.products).map((p, i) => prep(DEMO ? { ...p, price: [1500, 2000, 2500][i % 3] } : p));
}
const byId = id => items.find(p => p.id === id);
const buyable = p => p && p.price && !p.out && state === "ready";
async function call(action, data) {
  const r = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action, ...data }) });
  return r.json();
}
async function refresh() {
  try {
    const r = await (await fetch(API + "?action=config")).json();
    if (!r.ok) throw 0;
    load(r); state = "ready";
  } catch { state = "offline"; }
  draw();
}

/* ---------- pieces ---------- */
const pic = (p, i, cls, sizes, lazy = true) => { const x = p.pics[i]; return `<img class="${cls}" src="${esc(x.small)}" srcset="${esc(x.small)} 560w, ${esc(x.src)} 1100w" sizes="${sizes}" width="${x.w}" height="${x.h}" alt="${i ? "" : esc(p.brand + " " + p.name)}"${lazy ? ' loading="lazy"' : ""}>`; };
const priceText = p => p.price ? peso(p.price) : state === "loading" ? "Loading price" : "Price coming soon";
const topNotes = p => p.notes.map(n => n.split(",")[0].trim()).filter(Boolean).join(", ");
const allNotes = p => p.notes.join(",").split(",").map(x => x.trim()).filter(Boolean);
const shipFee = (region, sub) => { const z = ship.find(x => x.region === region), over = Number(S.FREE_SHIPPING_OVER); return !z ? null : over > 0 && sub >= over ? 0 : Number(z.fee); };
const online = () => pays.filter(m => m.id !== "COD"), hasCod = () => pays.some(m => m.id === "COD");
const orList = a => a.length > 1 ? a.slice(0, -1).join(", ") + " or " + a.at(-1) : a[0] || "";
const lines = () => Object.entries(cart).map(([id, q]) => ({ p: byId(id), q })).filter(l => l.p);
const subtotal = () => lines().reduce((t, l) => t + (l.p.price || 0) * l.q, 0);
const downOf = total => Math.min(total, S.DOWN_PAYMENT_TYPE === "FIXED" ? Number(S.DOWN_PAYMENT_VALUE) || 0 : Math.ceil(total * (Number(S.DOWN_PAYMENT_VALUE) || 0) / 100));
const dueNow = (total, method, plan) => method === "COD" ? (yes(S.COD_NEEDS_DOWN_PAYMENT) ? downOf(total) : 0) : plan === "DOWN" ? downOf(total) : total;
function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 2600); }

/* ---------- hero ---------- */
let hero = 0, heroTimer;
function drawHero() {
  const list = D.featured.map(byId).filter(Boolean).length ? D.featured.map(byId).filter(Boolean) : items.slice(0, 5);
  if (!list.length) return;
  hero %= list.length;
  $("#heroPic").innerHTML = list.map((p, i) => pic(p, 0, i === hero ? "on" : "", "(max-width:760px) 90vw, 46vw", false)).join("");
  $("#heroTabs").innerHTML = list.map((p, i) => `<button type="button" data-hero="${i}" aria-pressed="${i === hero}"><i style="--s:${p.color}"><img src="${esc(p.pics[0].small)}" alt=""></i><span><span>${esc(p.brand)}</span>${esc(p.name)}</span></button>`).join("");
  heroFacts(list[hero]);
}
function heroFacts(p) {
  const first = i => (p.notes[i] || "").split(",")[0].trim();
  $("#heroPic").dataset.view = p.id;
  $("#heroPic").setAttribute("aria-label", "View " + p.name);
  [["#chip1", "Opens with", first(0)], ["#chip2", "Dries down to", first(2)]].forEach(([e, t, n]) => { $(e).hidden = !n; $(e).innerHTML = `${t}<b>${esc(n)}</b>`; });
}
function setHero(i) {
  const tabs = [...document.querySelectorAll("[data-hero]")]; if (!tabs.length) return;
  hero = i % tabs.length;
  const p = (D.featured.map(byId).filter(Boolean).length ? D.featured.map(byId).filter(Boolean) : items)[hero];
  tabs.forEach((t, j) => t.setAttribute("aria-pressed", j === hero));
  document.querySelectorAll("#heroPic img").forEach((m, j) => m.classList.toggle("on", j === hero));
  heroFacts(p);
}
if (!still) heroTimer = setInterval(() => { if (!document.hidden && scrollY < innerHeight * .7 && !document.querySelector("dialog[open]")) setHero(hero + 1); }, 7000);

/* The trail of scent: fine lines leaving the bottle and drifting across the hero. */
{
  const c = $("#sillage"), x = c.getContext("2d"); let w, h, seen = true, last = 0;
  const paint = t => {
    x.clearRect(0, 0, w, h);
    const phone = w < 760, sx = w * (phone ? .62 : .66), sy = h * (phone ? .66 : .42), N = 26, T = t / 1000;
    const g = x.createLinearGradient(sx, 0, phone ? -w * .1 : 0, 0);
    g.addColorStop(0, "rgba(238,187,98,0)"); g.addColorStop(.18, "rgba(238,187,98,.6)"); g.addColorStop(.6, "rgba(238,187,98,.22)"); g.addColorStop(1, "rgba(238,187,98,0)");
    x.strokeStyle = g; x.lineWidth = .8;
    for (let i = 0; i < N; i++) {
      const k = i / N; x.beginPath();
      for (let j = 0; j <= 60; j++) {
        const u = j / 60, a = h * .16 * u;
        const px = sx - u * (sx + w * .06), py = sy - u * h * (.12 + .34 * k) + Math.sin(u * 5.2 + T * .22 + k * 2.1) * a + Math.sin(u * 9 - T * .16 + k * 3.4) * a * .38;
        j ? x.lineTo(px, py) : x.moveTo(px, py);
      }
      x.stroke();
    }
  };
  const size = () => { const r = Math.min(devicePixelRatio || 1, 2); w = c.clientWidth || 1; h = c.clientHeight || 1; c.width = w * r; c.height = h * r; x.setTransform(r, 0, 0, r, 0, 0); paint(last || 4000); };
  const ro = new ResizeObserver(size); ro.observe(c);
  if (!still) {
    const io = new IntersectionObserver(e => { const was = seen; seen = e[0].isIntersecting; if (seen && !was) requestAnimationFrame(loop); }); io.observe(c);
    size(); const loop = t => { if (!seen) return; if (t - last > 32) { last = t; paint(t); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}

/* ---------- collection ---------- */
function drawChips() {
  const set = ["All", ...(items.some(p => p.label) ? [...new Set(items.map(p => p.label).filter(Boolean))] : []), ...new Set(items.map(p => p.brand).filter(Boolean))];
  if (!set.includes(filter)) filter = "All";
  $("#chips").innerHTML = set.map(c => `<button type="button" data-chip="${esc(c)}" aria-pressed="${c === filter}">${esc(c)}</button>`).join("");
}
function drawGrid() {
  const q = $("#search").value.trim().toLowerCase(), sort = $("#sort").value;
  let l = items.filter(p => (filter === "All" || p.label === filter || p.brand === filter) && (!q || [p.brand, p.name, p.edition, p.label, ...p.notes].join(" ").toLowerCase().includes(q)));
  if (sort === "name") l = [...l].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "low" || sort === "high") l = [...l].sort((a, b) => a.price === b.price ? 0 : !a.price ? 1 : !b.price ? -1 : sort === "low" ? a.price - b.price : b.price - a.price);
  $("#shopCount").textContent = `${l.length} ${l.length === 1 ? "perfume" : "perfumes"}`;
  $("#grid").innerHTML = l.length ? l.map(p => `<article class="card">
    <button type="button" class="stage" style="--s:${p.color}" data-view="${esc(p.id)}" aria-label="View ${esc(p.brand + " " + p.name)}">
      ${p.label ? `<span class="tag">${esc(p.label)}</span>` : ""}${p.out ? '<span class="tag out">Sold out</span>' : ""}
      ${pic(p, 0, "main", "(max-width:1060px) 46vw, 30vw")}${p.pics[1] ? pic(p, 1, "alt", "(max-width:1060px) 46vw, 30vw") : ""}
    </button>
    <div class="info"><p class="b">${esc([p.brand, p.size].filter(Boolean).join(", "))}</p><h3><button type="button" data-view="${esc(p.id)}">${esc(p.name)}</button></h3>
    <p class="p ${p.price ? "" : "soon"}">${priceText(p)}</p><p class="n">${esc(topNotes(p))}</p>
    ${buyable(p) ? `<button type="button" class="add" data-add="${esc(p.id)}" aria-label="Add ${esc(p.name)} to bag">Add to bag</button>` : `<button type="button" class="add see" data-view="${esc(p.id)}" aria-label="See details for ${esc(p.name)}">See details</button>`}</div>
  </article>`).join("") : `<div class="none"><p>No perfume matches that yet.</p><button type="button" class="add" data-reset>Show all perfumes</button></div>`;
}

/* ---------- scent finder ---------- */
const FAMILIES = {
  Fresh: /bergamot|citrus|lemon|orange$|mandarin|grapefruit|verbena|lime|mint|green tea|ginger|juniper|sage|lavender|aquatic|marine/i,
  Sweet: /apple|plum|currant|berry|peach|pear|vanilla|tonka|caramel|honey|chocolate|praline|coconut/i,
  Floral: /neroli|blossom|rose|jasmine|geranium|lily|floral|violet|iris|peony|tuberose/i,
  Woody: /wood|birch|cedar|oud|patchouli|vetiver|moss|leather|tobacco/i,
  "Warm and spicy": /./
};
const famOf = n => Object.keys(FAMILIES).find(f => FAMILIES[f].test(n));
function drawNotes() {
  const n = {}, g = {};
  items.forEach(p => new Set(allNotes(p)).forEach(x => (n[x] ??= []).push(p)));
  Object.keys(n).sort((a, b) => n[b].length - n[a].length || a.localeCompare(b)).forEach(k => (g[famOf(k)] ??= []).push(k));
  const fams = Object.keys(FAMILIES).filter(f => g[f]);
  if (!g[fam]) fam = fams[0];
  if (!fam) return;
  if (!g[fam].includes(note)) note = fam === "Sweet" && n.Vanilla && !note ? "Vanilla" : g[fam][0];
  const btn = (k, attr, on) => `<button type="button" ${attr}="${esc(k)}" aria-pressed="${on}">${esc(k)}</button>`;
  $("#fams").innerHTML = fams.map(f => btn(f, "data-fam", f === fam)).join("");
  $("#noteWords").innerHTML = g[fam].map(k => btn(k, "data-note", k === note)).join("");
  const hit = n[note];
  $("#hitLine").innerHTML = `${hit.length} ${hit.length === 1 ? "perfume" : "perfumes"} with <em>${esc(note.toLowerCase())}</em>`;
  $("#noteHits").innerHTML = hit.map(p => `<button type="button" data-view="${esc(p.id)}"><i class="stage" style="--s:${p.color}">${pic(p, 0, "", "(max-width:760px) 60vw, 280px")}</i><span><b>${esc(p.name)}</b>${esc(p.brand)}${p.price ? ", " + peso(p.price) : ""}</span></button>`).join("");
  $("#noteHits").scrollTo(0, 0);
}

/* ---------- who it is for ---------- */
function drawWho() {
  $("#who").innerHTML = D.occasions.map(o => [o, byId(o.id)]).filter(x => x[1]).map(([o, p]) => `<button type="button" class="card" data-view="${esc(p.id)}"><span class="stage" style="--s:${p.color}">${pic(p, 0, "main", "(max-width:820px) 90vw, 30vw")}</span><div><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p><b>Try ${esc(p.name)}</b></div></button>`).join("");
  const run = [...new Set(items.map(p => p.brand).filter(Boolean))].map(b => `${esc(b)}<img src="img/lion-dark.svg" alt="">`).join("");
  $("#band").innerHTML = `<span>${run.repeat(3)}</span>`.repeat(2);
}

/* ---------- page facts ---------- */
function drawFacts() {
  $("#rates").innerHTML = ship.map(z => `<div class="rate"><span>${esc(z.region)}</span><span>${Number(z.fee) ? peso(z.fee) : "Free"}</span></div>`).join("");
  const over = Number(S.FREE_SHIPPING_OVER); $("#freeShip").hidden = !(over > 0); $("#freeShip").textContent = over > 0 ? `Free delivery on orders of ${peso(over)} or more.` : "";
  const cod = hasCod(), names = orList(online().map(m => m.name)), dp = yes(S.COD_NEEDS_DOWN_PAYMENT);
  $("#codAnswer").textContent = !cod ? "Cash on delivery is not available right now. Please pay online." : dp ? "Yes. Cash on delivery orders need an online down payment first. You will see the exact amount at checkout." : "Yes. Choose cash on delivery at checkout and pay the full amount when your order arrives.";
  $("#payWorry").innerHTML = cod && !dp ? "<b>Then pay when it’s in your hands.</b> Choose cash on delivery at checkout. Prefer to pay online? We check every payment ourselves and email you once it is confirmed." : "<b>You’ll always know where your order is.</b> You get an order number right away, and an email when we confirm your payment and when we ship.";
  $("#payStep").textContent = !cod ? `Pay by ${names}, then send us the reference number.` : !names ? "Choose cash on delivery and pay when your order arrives." : `Pay by ${names}, or choose cash on delivery.`;
  $("#cFb").href = safeUrl(S.FACEBOOK_URL) || "#contact";
  $("#cTel").textContent = S.CONTACT_NUMBER; $("#cTel").href = "tel:" + String(S.CONTACT_NUMBER).replace(/[^\d+]/g, "");
  $("#cMail").textContent = S.CONTACT_EMAIL; $("#cMail").href = "mailto:" + S.CONTACT_EMAIL;
  $("#cSample").hidden = !/example\.com$/.test(S.CONTACT_EMAIL);
  const m = DEMO ? "Demo: prices are samples and orders are not sent." : !API ? "Preview: this shop is not connected yet, so orders are not sent." : state === "offline" ? "We cannot load prices right now. Please refresh, or message us to order." : "";
  $("#notice").hidden = !m; $("#notice").textContent = m;
}
function drawCount() { $("#cartCount").textContent = lines().reduce((t, l) => t + l.q, 0); }
function draw() { drawHero(); drawChips(); drawGrid(); drawWho(); drawNotes(); drawFacts(); drawCount(); if ($("#cart").open) drawCart(); }

/* ---------- product ---------- */
function openProduct(id) {
  const p = byId(id); if (!p) return; const d = $("#product"); let q = 1;
  d.innerHTML = `<button type="button" class="x" data-close>Close</button>
  <div class="gal" style="--s:${p.color}"><div class="stage" style="--s:${p.color}">${pic(p, 0, "main", "(max-width:760px) 90vw, 520px")}</div>
  ${p.pics.length > 1 ? `<div class="thumbs">${p.pics.map((x, i) => `<button type="button" data-thumb="${i}" aria-pressed="${!i}" aria-label="Photo ${i + 1}"><img src="${esc(x.small)}" alt=""></button>`).join("")}</div>` : ""}</div>
  <div class="pd">${p.label ? `<span class="him">${esc(p.label)}</span>` : ""}
    <div><p class="meta">${esc(p.brand)}</p><h2>${esc(p.name)}</h2></div>
    ${[p.edition, p.type, p.size].some(Boolean) ? `<p class="meta">${esc([p.edition, p.type, p.size].filter(Boolean).join(", "))}</p>` : ""}
    <p>${esc(p.description)}</p>
    <dl class="pyr">${["Opens with", "Heart", "Dries to"].map((t, i) => p.notes[i] ? `<div><dt>${t}</dt><dd>${esc(p.notes[i])}</dd></div>` : "").join("")}</dl>
    <p class="price">${priceText(p)}</p>
    ${buyable(p) ? `<div class="buy"><div class="qty"><button type="button" data-q="-1" aria-label="Fewer">&minus;</button><output>1</output><button type="button" data-q="1" aria-label="More">+</button></div><button type="button" class="btn ink" id="pdAdd">Add to bag</button></div>`
      : `<form id="lead" novalidate><fieldset><legend>${p.out ? "Tell me when it is back" : "Tell me when the price is out"}</legend><div class="two">${field("leadName", "Name", "name")}${field("leadContact", "Mobile or email", "off")}</div><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"></fieldset><p class="err" role="alert"></p><button class="btn ink wide">Notify me</button></form>`}
  </div>`;
  d.querySelectorAll("[data-thumb]").forEach(b => b.onclick = () => { d.querySelectorAll("[data-thumb]").forEach(t => t.setAttribute("aria-pressed", t === b)); d.querySelector(".gal .stage").innerHTML = pic(p, +b.dataset.thumb, "main", "(max-width:760px) 90vw, 520px", false); });
  d.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { q = Math.max(1, Math.min(maxQ(p), q + +b.dataset.q)); d.querySelector("output").textContent = q; });
  const a = $("#pdAdd"); if (a) a.onclick = () => { add(id, q, true); d.close(); openCart(); };
  const f = $("#lead"); if (f) f.onsubmit = async e => {
    e.preventDefault(); const er = f.querySelector(".err"), name = f.leadName.value.trim(), contact = f.leadContact.value.trim();
    if (!name || contact.length < 6) { er.textContent = "Please enter your name and a mobile number or email."; return; }
    const b = f.querySelector(".btn"); b.disabled = true; er.textContent = "";
    try {
      const r = API ? await call("createLead", { name, contact, product: p.id, website: f.website.value }) : { ok: true };
      if (!r.ok) throw r.message;
      f.innerHTML = `<p><b>${API ? "Thank you. We will message you." : "This is a preview, so nothing was sent."}</b></p>`;
    } catch (x) { er.textContent = typeof x === "string" ? x : "That did not send. Please try again."; b.disabled = false; }
  };
  if (!d.open) d.showModal(); d.scrollTop = 0;
}
const field = (id, label, auto, extra = "") => `<label class="f" for="${id}">${label}<input id="${id}" name="${id}" autocomplete="${auto}" ${extra}><span class="er" id="${id}-e"></span></label>`;
const maxQ = p => Math.min(10, p.stock ?? 10);

/* ---------- bag ---------- */
function add(id, n = 1, quiet) { const p = byId(id); if (!buyable(p)) return; cart[id] = Math.min(maxQ(p), (cart[id] || 0) + n); save(); if (!quiet) toast(`${p.name} is in your bag`); }
function save() { store.set("lions-cart", cart); drawCount(); }
function drawCart() {
  const l = lines(), ready = l.length && l.every(x => buyable(x.p));
  $("#cart").innerHTML = `<button type="button" class="x" data-close>Close</button><header><h2>Your bag</h2></header>` + (l.length ? `<div class="lines">${l.map(({ p, q }) => `<div class="line-i"><i style="--s:${p.color}">${pic(p, 0, "", "88px")}</i><div><b>${esc(p.name)}</b><span class="fine">${esc([p.brand, p.size].filter(Boolean).join(", "))}</span><br><span class="qty"><button type="button" data-cq="-1" data-id="${esc(p.id)}" aria-label="Fewer ${esc(p.name)}">&minus;</button><output>${q}</output><button type="button" data-cq="1" data-id="${esc(p.id)}" aria-label="More ${esc(p.name)}">+</button></span><button type="button" class="rm" data-rm="${esc(p.id)}">Remove</button></div><span>${buyable(p) ? peso(p.price * q) : p.out ? "Sold out" : "No price yet"}</span></div>`).join("")}</div>
  <div class="sum"><p class="row t"><span>Subtotal</span><span>${peso(subtotal())}</span></p><p class="fine">Delivery is added at checkout.</p>${ready ? "" : '<p class="err">Please remove items that are not available.</p>'}<button type="button" class="btn ink wide" id="goCheckout" ${ready ? "" : "disabled"}>Check out</button></div>`
    : `<div class="empty"><p>Nothing here yet.</p><button type="button" class="btn ink" data-shop>See the perfumes</button></div>`);
}
function openCart() { drawCart(); if (!$("#cart").open) $("#cart").showModal(); }

/* ---------- checkout ---------- */
const FIELDS = [["name", "Full name", "name"], ["mobile", "Mobile number", "tel", 'inputmode="tel" placeholder="09XX XXX XXXX"'], ["email", "Email", "email", 'type="email"'], ["address", "House number and street", "address-line1", 'placeholder="Example: 24 Mabini Street"']];
const PLACE = [["province", "Province", "Choose your province"], ["city", "City or municipality", "Choose your city"], ["barangay", "Barangay", "Choose your barangay"]];
const zoneOf = prov => Object.prototype.hasOwnProperty.call(PH, prov) ? ZONES[PH[prov][0]] : "";
const brgys = {};
async function loadBrgys(prov) {
  if (!brgys[prov]) { const r = await fetch(`ph/${PH[prov][1]}.json`); if (!r.ok) throw 0; brgys[prov] = await r.json(); }
  return brgys[prov];
}
const pickList = ([k, label, hint]) => `<label class="f" for="${k}">${label}<select id="${k}" name="${k}" data-hint="${hint}"></select><span class="er" id="${k}-e"></span></label>`;
function fill(k, list, hint) {
  const e = $("#" + k); if (!e) return;
  if (!list.includes(form[k])) form[k] = list.length === 1 ? list[0] : "";
  e.innerHTML = `<option value="">${hint || e.dataset.hint}</option>` + list.map(x => `<option${x === form[k] ? " selected" : ""}>${esc(x)}</option>`).join("");
  e.disabled = !list.length;
}
/* Province decides the cities, the city decides the barangays, and the province decides the fee. */
async function fillPlaces(from) {
  if (from === "all") fill("province", Object.keys(PH));
  if (from !== "city") fill("city", form.province ? PH[form.province][2] : [], form.province ? "" : "Choose a province first");
  const prov = form.province, city = form.city;
  if (!city) return fill("barangay", [], "Choose a city first");
  const keep = form.barangay; if (!brgys[prov]) { $("#barangay").disabled = true; $("#barangay").innerHTML = '<option value="">Loading barangays</option>'; }
  try {
    const all = await loadBrgys(prov); if (form.city !== city || form.province !== prov) return;
    form.barangay = keep; fill("barangay", all[city]); store.set("lions-form", form);
  } catch {
    // The list did not load, so let the buyer type it instead of getting stuck.
    const e = $("#barangay"); if (e && e.tagName === "SELECT") e.outerHTML = `<input id="barangay" name="barangay" placeholder="Type your barangay" value="${esc(keep || "")}">`;
  }
}
const mobileOk = v => { const d = v.replace(/\D/g, "").replace(/^63/, "0"); return /^09\d{9}$/.test(d); };
let reqId = "", captcha = null;
function openCheckout() {
  const d = $("#checkout"), g = online().length, terms = String(S.PAYMENT_TERMS).toUpperCase();
  if (!pays.some(m => m.id === form.method)) form.method = pays[0]?.id;
  form.plan = terms === "DOWN" ? "DOWN" : terms === "CHOICE" && form.plan === "DOWN" ? "DOWN" : "FULL";
  reqId = crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random();
  const val = k => `value="${esc(form[k] || "")}"`;
  const F = Object.fromEntries(FIELDS.map(([k, l, a, x = ""]) => [k, field(k, l, a, x + " " + val(k))]));
  const radio = (n, v, t, s = "") => `<label><input type="radio" name="${n}" value="${esc(v)}" ${form[n] === v ? "checked" : ""}><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ""}</span></label>`;
  d.innerHTML = `<button type="button" class="x" data-close>Close</button><div class="co"><form id="coForm" novalidate><h2>Checkout</h2>
    <fieldset><legend>Your details</legend>${F.name}<div class="two">${F.mobile}${F.email}</div></fieldset>
    <fieldset><legend>Deliver to</legend>${pickList(PLACE[0])}<div class="two">${pickList(PLACE[1])}${pickList(PLACE[2])}</div>${F.address}
    <p class="shipline" id="shipLine" aria-live="polite"></p>
    <label class="f" for="remarks">Landmark or delivery notes (optional)<textarea id="remarks" name="remarks" maxlength="300">${esc(form.remarks || "")}</textarea></label></fieldset>
    <fieldset><legend>Payment</legend><div class="pick">${pays.map(m => radio("method", m.id, m.name, m.id === "COD" && yes(S.COD_NEEDS_DOWN_PAYMENT) ? "Needs an online down payment" : m.note)).join("")}</div>
    ${g && terms === "CHOICE" ? `<div class="pick" id="planPick">${radio("plan", "FULL", "Pay in full")}${radio("plan", "DOWN", "Down payment", S.DOWN_PAYMENT_TYPE === "FIXED" ? peso(S.DOWN_PAYMENT_VALUE) : S.DOWN_PAYMENT_VALUE + "% now")}</div>` : ""}</fieldset>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div id="captcha"></div>
    <p class="err" role="alert" id="coErr"></p><button class="btn ink wide" id="place">Place order</button><p class="fine">We use these details to process and deliver this order.</p></form><aside id="coSum"></aside></div>`;
  const f = $("#coForm");
  const sync = e => { new FormData(f).forEach((v, k) => { if (k !== "website" && !k.startsWith("cf-")) form[k] = v; }); store.set("lions-form", form); if ($("#planPick")) $("#planPick").hidden = form.method === "COD"; if (e && ["province", "city"].includes(e.target.name)) { if (e.target.name === "province") form.city = ""; form.barangay = ""; fillPlaces(e.target.name); } drawSum(); };
  f.addEventListener("input", sync); f.onsubmit = place; fillPlaces("all"); sync(); mountCaptcha();
  $("#cart").close(); if (!d.open) d.showModal(); d.scrollTop = 0;
}
function mountCaptcha() {
  captcha = null; if (!S.TURNSTILE_SITE_KEY || !API) return;
  const go = () => { if ($("#captcha")) captcha = turnstile.render("#captcha", { sitekey: S.TURNSTILE_SITE_KEY }); };
  if (window.turnstile) return go();
  const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.onload = go; document.head.append(s);
}
function totals() { const sub = subtotal(), fee = shipFee(zoneOf(form.province), sub), total = sub + (fee ?? 0); return { sub, fee, total, due: dueNow(total, form.method, form.plan) }; }
const feeText = f => f === null ? (form.province ? "Not available" : "Choose province") : f ? peso(f) : "Free";
function drawSum() {
  const t = totals(), z = zoneOf(form.province);
  if ($("#shipLine")) $("#shipLine").innerHTML = !z ? "<span>Choose your province and we will add the delivery fee.</span>" : t.fee === null ? `<span>We do not deliver to ${esc(form.province)} yet. Please message us.</span>` : `<span>Delivery to ${esc(form.province)}${z !== form.province ? ` (${z})` : ""}</span><b>${feeText(t.fee)}</b>`;
  $("#coSum").innerHTML = `<h3>Your order</h3><div class="items">${lines().map(({ p, q }) => `<p class="row"><span>${q} &times; ${esc(p.name)}</span><span>${peso(p.price * q)}</span></p>`).join("")}</div>
  <p class="row"><span>Subtotal</span><span>${peso(t.sub)}</span></p><p class="row"><span>Delivery${form.province ? " to " + esc(form.province) : ""}</span><span>${feeText(t.fee)}</span></p><p class="row t"><span>${t.fee === null ? "Total before delivery" : "Total"}</span><span>${peso(t.total)}</span></p>
  ${t.due < t.total ? `<p class="row"><span>${t.due ? "Down payment now" : "Pay now"}</span><span>${peso(t.due)}</span></p><p class="row"><span>${t.due ? "Balance" : "Pay on delivery"}</span><span>${peso(t.total - t.due)}</span></p>` : ""}${t.due && t.due < t.total ? `<p class="fine">${esc(S.BALANCE_NOTE)}</p>` : ""}`;
}
async function place(e) {
  e.preventDefault(); const f = e.target; let bad = null;
  const check = { name: v => v.length > 1 || "Enter your full name.", mobile: v => mobileOk(v) || "Enter an 11-digit number that starts with 09.", email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "Enter a valid email.", province: v => !v ? "Choose your province." : shipFee(zoneOf(v), 0) !== null || "We do not deliver here yet. Please message us.", city: v => !!v || "Choose your city or municipality.", barangay: v => !!v || "Choose your barangay.", address: v => v.length > 2 || "Enter your house number and street." };
  for (const k in check) { const r = check[k](f[k].value.trim()); f[k].setAttribute("aria-invalid", r !== true); f[k].setAttribute("aria-describedby", k + "-e"); $(`#${k}-e`).textContent = r === true ? "" : r; if (r !== true) bad ??= f[k]; }
  if (bad) { bad.focus(); return; }
  const b = $("#place"), er = $("#coErr"); b.disabled = true; b.textContent = "Placing your order"; er.textContent = "";
  const t = totals(), data = { requestId: reqId, customer: Object.fromEntries([...FIELDS.map(x => x[0]), ...PLACE.map(x => x[0]), "remarks"].map(k => [k, String(form[k] || "").trim()])), items: lines().map(l => ({ id: l.p.id, qty: l.q })), method: form.method, plan: form.plan, expectedTotal: t.total, website: f.website.value, captcha: captcha !== null && window.turnstile ? turnstile.getResponse(captcha) : "" };
  try {
    const r = API ? await call("createOrder", data) : { ok: true, orderId: "LPS-SAMPLE", token: "", total: t.total, dueNow: t.due };
    if (!r.ok) {
      if (r.code === "CHANGED") { await refresh(); drawSum(); reqId = String(Date.now()) + Math.random(); }
      throw r.message;
    }
    order = { ...r, method: form.method, name: form.name }; cart = {}; save();
    r.dueNow > 0 ? drawPay() : drawDone();
  } catch (x) {
    er.textContent = typeof x === "string" ? x : "We could not reach the shop. Your order may not have been saved, so please try again.";
    b.disabled = false; b.textContent = "Place order"; if (captcha !== null && window.turnstile) turnstile.reset(captcha);
  }
}
function drawPay() {
  const o = order, m = online().find(x => x.id === o.method) || online()[0] || {}, qr = m.qr ? imageUrl(m.qr) : "", sample = /sample-qr\.svg$/.test(qr);
  $("#checkout").innerHTML = `<button type="button" class="x" data-close>Close</button><div class="co"><div class="pay"><h2>${qr ? "Scan to pay" : "Send your payment"}</h2>
    <div class="qr ${qr ? "" : "bare"}">${qr ? `<img src="${esc(qr)}" alt="${esc(m.name)} QR code" width="230" height="230">` : ""}<div><p><b>${esc(m.name || "Please message us for the payment details.")}</b></p><p>${o.dueNow < o.total ? "Down payment" : "Amount to pay"}</p><p class="amt">${peso(o.dueNow)}</p><p>${[m.account, m.number].filter(Boolean).map(esc).join("<br>")}</p>${sample || !qr ? "" : `<a class="link" href="${esc(qr)}" download="lions-payment-qr" target="_blank" rel="noopener">Save QR to upload in your app</a>`}${sample ? '<p class="err">This is a sample QR. Please do not send money to it.</p>' : ""}</div></div>
    <form id="refForm" style="padding:0" novalidate>${field("reference", "Reference number", "off", 'inputmode="numeric" maxlength="24"')}<p class="err" role="alert"></p><button class="btn ink wide">Send reference number</button></form></div>
    <aside><h3>Order number</h3><p class="oid">${esc(o.orderId)}</p><p>Keep this number. Your order is saved, and we ship after we confirm your payment.</p>${o.dueNow < o.total ? `<p>${esc(S.BALANCE_NOTE)}</p>` : ""}</aside></div>`;
  $("#checkout").scrollTop = 0;
  $("#refForm").onsubmit = async e => {
    e.preventDefault(); const f = e.target, v = f.reference.value.replace(/\s/g, ""), er = f.querySelector(".err"), b = f.querySelector(".btn");
    if (!/^[A-Za-z0-9-]{6,24}$/.test(v)) { er.textContent = "Enter the reference number from your payment receipt."; return; }
    b.disabled = true; er.textContent = "";
    try { const r = API ? await call("submitPaymentReference", { orderId: o.orderId, token: o.token, reference: v }) : { ok: true }; if (!r.ok) throw r.message; o.sent = true; drawDone(); }
    catch (x) { er.textContent = typeof x === "string" ? x : "That did not send. Please try again."; b.disabled = false; }
  };
}
/* Words come from the "Thank You Page" tab. An empty cell hides that line. */
function drawDone() {
  const o = order, k = o.sent || o.dueNow > 0 ? "GCASH" : "COD";
  const words = { name: String(o.name || "").trim().split(/\s+/)[0], order: o.orderId, total: peso(o.total), due: peso(o.dueNow), balance: peso(o.total - o.dueNow), shop: S.SHOP_NAME };
  const say = key => esc(String(T[key] ?? "").trim().replace(/\{(\w+)\}/g, (m, w) => words[w] ?? m)).replace(/\n/g, "<br>");
  const steps = [1, 2, 3].map(i => say(`${k}_STEP_${i}`)).filter(Boolean), go = safeUrl(String(T.BUTTON_LINK || "").trim() || "#"), link = String(T.BUTTON_LINK || "").trim() && go;
  $("#checkout").innerHTML = `<button type="button" class="x" data-close>Close</button><div class="done"><div class="done-top dark"><img src="img/lion.svg" alt="" width="84" height="84">${say("NOTE") ? `<p class="hand">${say("NOTE")}</p>` : ""}<h2>${say(k + "_HEADLINE")}</h2><p>${say(k + "_MESSAGE")}</p></div>
  <div class="done-in">${API && !o.sample ? "" : '<p class="err">This is a preview, so nothing was saved or sent.</p>'}<p class="oid"><span>Order number</span>${esc(o.orderId)}</p>
  ${steps.length ? `<div><h3>${say("STEPS_TITLE")}</h3><ol class="next">${steps.map(x => `<li>${x}</li>`).join("")}</ol></div>` : ""}${say("HELP_TEXT") ? `<p class="fine">${say("HELP_TEXT")}</p>` : ""}
  ${say("BUTTON_TEXT") ? link ? `<a class="btn" href="${esc(go)}">${say("BUTTON_TEXT")}<i></i></a>` : `<button type="button" class="btn" data-close>${say("BUTTON_TEXT")}<i></i></button>` : ""}</div></div>`;
  $("#checkout").scrollTop = 0;
}

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("button,a"); if (!t) { if (e.target.matches("dialog[open]#cart, dialog[open]#product")) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); } return; }
  const d = t.dataset;
  if (d.hero) { clearInterval(heroTimer); setHero(+d.hero); }
  else if (d.view) openProduct(d.view);
  else if (d.add) add(d.add);
  else if (d.chip) { filter = d.chip; drawChips(); drawGrid(); document.querySelector(`[data-chip="${CSS.escape(filter)}"]`)?.focus(); }
  else if (d.fam) { fam = d.fam; note = note || " "; drawNotes(); document.querySelector(`[data-fam="${CSS.escape(fam)}"]`)?.focus(); }
  else if (d.note) { note = d.note; drawNotes(); document.querySelector(`[data-note="${CSS.escape(note)}"]`)?.focus(); }
  else if ("reset" in d) { filter = "All"; $("#search").value = ""; drawChips(); drawGrid(); }
  else if ("close" in d) t.closest("dialog").close();
  else if ("shop" in d) { $("#cart").close(); $("#shop").scrollIntoView(); }
  else if (d.cq) { const p = byId(d.id); cart[d.id] = Math.min(maxQ(p), (cart[d.id] || 0) + +d.cq); if (cart[d.id] < 1) delete cart[d.id]; save(); drawCart(); }
  else if (d.rm) { delete cart[d.rm]; save(); drawCart(); }
  else if (t.id === "goCheckout") openCheckout();
  else if (t.id === "cartOpen") openCart();
});
$("#search").addEventListener("input", drawGrid); $("#sort").addEventListener("change", drawGrid);

load(null); draw();
/* Add ?thanks=gcash or ?thanks=cod to the address to see the thank you page with sample details. */
const peek = new URLSearchParams(location.search).get("thanks");
(API ? refresh() : Promise.resolve()).then(() => {
  if (!peek) return;
  const cod = peek.toLowerCase() === "cod";
  order = { orderId: "LPS-SAMPLE", total: 2150, dueNow: cod ? 0 : 2150, sent: !cod, name: "Maria Santos", sample: true };
  drawDone(); $("#checkout").showModal();
});
}
