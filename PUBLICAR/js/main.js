/* ==========================================================================
   main.js — renderiza la página desde SITE_DATA (data.js) e inicia los
   componentes interactivos. Un bloque por componente:
     1. Helpers (placeholders, imágenes/videos con caja de respaldo)
     2. Render de secciones
     3. initCylinder()      — testimonios en anillo 3D
     4. initReviews()       — carrusel horizontal de reseñas
     5. initFlipCards()     — tarjetas de cursos que giran
     6. initReveal()        — fade-in de secciones al hacer scroll
   ========================================================================== */
"use strict";

const D = SITE_DATA; // global de data.js (const de script: no cuelga de window)
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- 1. Helpers --------------------------------------------------- */

// Escribe un texto; los trozos [ENTRE CORCHETES] salen resaltados como placeholder.
function setText(node, str) {
  node.textContent = "";
  // *texto* = palabra resaltada con el degradado (.hl); [texto] = placeholder
  String(str ?? "").split(/(\[[^\]]*\]|\*[^*]+\*)/).forEach((part) => {
    if (!part) return;
    if (/^\*[^*]+\*$/.test(part)) {
      const s = document.createElement("span");
      s.className = "hl";
      s.textContent = part.slice(1, -1);
      node.append(s);
    } else if (/^\[.*\]$/.test(part)) {
      const s = document.createElement("span");
      s.className = "ph";
      s.textContent = part;
      node.append(s);
    } else {
      node.append(part);
    }
  });
  return node;
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) setText(n, text);
  return n;
}

// Caja gris con el nombre del archivo esperado (asset que todavía no existe).
function missingBox(path, { label, play } = {}) {
  const box = el("span", "missing");
  if (play) box.append(playIcon("missing-play"));
  if (label) box.append(el("strong", "missing-label", label));
  box.append(el("code", "missing-path", path));
  return box;
}

function svg(markup, cls) {
  const wrap = document.createElement("span");
  wrap.innerHTML = markup.trim();
  const node = wrap.firstChild;
  if (cls) node.setAttribute("class", cls);
  node.setAttribute("aria-hidden", "true");
  return node;
}
const playIcon = (cls) => svg('<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>', cls);
const pauseIcon = (cls) => svg('<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', cls);

// <img> que, si el archivo no existe, se sustituye por la caja gris.
// `srcs` puede ser una lista: se prueba en orden (logo.png → logo.svg).
function smartImg(srcs, alt, cls, lazy = false) {
  const list = [].concat(srcs);
  const img = document.createElement("img");
  img.alt = alt;
  img.decoding = "async";
  if (lazy) img.loading = "lazy"; // antes de src, o no tiene efecto
  if (cls) img.className = cls;
  let i = 0;
  img.addEventListener("error", () => {
    i += 1;
    if (i < list.length) img.src = list[i];
    else img.replaceWith(missingBox(list.join(" / ")));
  });
  img.src = list[0];
  return img;
}

// <video> con caja de respaldo si no existe; la portada solo se pone si carga.
function smartVideo(src, poster, opts, onMissing) {
  const v = document.createElement("video");
  v.preload = "metadata";
  v.playsInline = true;
  v.setAttribute("playsinline", "");
  Object.assign(v, opts);
  v.addEventListener("error", onMissing, { once: true });
  if (poster) {
    const probe = new Image();
    probe.onload = () => { v.poster = poster; };
    probe.src = poster;
  }
  v.src = src;
  return v;
}

/* ---------- 2. Render de secciones --------------------------------------- */

function get(path) {
  return path.split(".").reduce((o, k) => (o == null ? o : o[k]), D);
}

function renderStatic() {
  $$("[data-text]").forEach((n) => setText(n, get(n.dataset.text)));
  $$("[data-aria]").forEach((n) => n.setAttribute("aria-label", get(n.dataset.aria)));
  // (botón "Llamada" retirado del hero; D.links.call se conserva en data.js)

  $(".nav-logo").append(smartImg(D.nav.logo, "Omar Benvenuto", "logo-img"));

  const years = $("#offer-years");
  years.append(el("strong", null, D.offer.years + "+"), " ", D.offer.yearsLine);
}

function renderHero() {
  const wrap = $("#hero-video");
  // YouTube exige saber desde qué página se reproduce (Referer). Abierta con
  // doble clic (file://) no hay página y sale "Error 153", así que en local se
  // usa el .mp4 de la carpeta; publicada (https) usa YouTube.
  if (D.hero.youtube && location.protocol !== "file:") return renderHeroYouTube(wrap, D.hero.youtube, D.hero.poster);
  const v = smartVideo(D.hero.video, D.hero.poster, { controls: true }, () => {
    wrap.replaceChildren(missingBox(D.hero.video, { play: true, label: "Video principal" }));
  });
  wrap.append(v);
}

/* Video principal desde YouTube (2026-11-21). Se ve la portada propia con un
   botón de play; el reproductor de YouTube solo se carga al tocarla (la página
   no descarga nada de YouTube antes). enablejsapi=1 permite pausarlo cuando
   suena un testimonio (ver "Un solo video suena a la vez" abajo). */
function renderHeroYouTube(wrap, id, poster) {
  const btn = el("button", "yt-facade");
  btn.type = "button";
  btn.setAttribute("aria-label", "Ver el video principal");
  const img = el("img");
  img.src = poster; img.alt = ""; img.decoding = "async";
  img.onerror = () => { img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; };
  btn.append(img);
  btn.insertAdjacentHTML("beforeend",
    '<span class="yt-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>');
  btn.addEventListener("click", () => {
    $$("video").forEach((v) => { if (!v.paused) v.pause(); });
    const f = document.createElement("iframe");
    f.className = "yt-frame";
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`;
    f.title = "Video principal";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin"; // sin esto YouTube da "Error 153"
    wrap.replaceChildren(f);
  }, { once: true });
  wrap.append(btn);
}

function renderTestimonials() {
  const ring = $("#cyl-ring");
  const dots = $("#cyl-dots");
  D.testimonials.forEach((t, i) => {
    const card = el("button", "cyl-card");
    card.type = "button";
    card.dataset.index = i;

    const media = el("span", "cyl-media");
    const v = smartVideo(t.video, t.poster, { loop: false }, () => {
      media.replaceChildren(missingBox(t.video, { label: t.name }));
      card.classList.add("is-missing");
    });
    v.addEventListener("play", () => card.classList.add("is-playing"));
    v.addEventListener("pause", () => card.classList.remove("is-playing"));
    v.addEventListener("ended", () => card.classList.remove("is-playing"));
    media.append(v);

    const overlay = el("span", "cyl-overlay");
    overlay.append(playIcon("i-play"), pauseIcon("i-pause"));

    card.append(media, overlay, el("span", "cyl-name", t.name));
    ring.append(card);

    const dot = el("button", "cyl-dot");
    dot.type = "button";
    dot.setAttribute("aria-label", `Testimonio ${i + 1}: ${t.name}`);
    dot.dataset.index = i;
    dots.append(dot);
  });
}

/* Estrellas de reseñas en SVG (2026-11-16): puntas redondeadas (trazo con
   stroke-linejoin round), degradado dorado para un relieve sutil ("bevel"),
   gris para la que falta y media estrella recortada a la mitad (4.5).
   Los degradados y el recorte se definen una sola vez (svg oculto). */
const STAR_PATH = "M12 2.8l2.75 5.57 6.15.9-4.45 4.34 1.05 6.12L12 16.84l-5.5 2.89 1.05-6.12L3.1 9.27l6.15-.9z";
function starDefs() {
  if (document.getElementById("rv-star-defs")) return;
  const wrap = document.createElement("div");
  wrap.innerHTML =
    '<svg id="rv-star-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<linearGradient id="rv-gold" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#FFE68A"/><stop offset=".45" stop-color="#FFC928"/><stop offset="1" stop-color="#EFA800"/></linearGradient>' +
    '<linearGradient id="rv-gray" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#EDEDF0"/><stop offset="1" stop-color="#CFCFD5"/></linearGradient>' +
    '<clipPath id="rv-half" clipPathUnits="userSpaceOnUse"><rect x="0" y="0" width="12" height="24"/></clipPath>' +
    "</defs></svg>";
  document.body.append(wrap.firstChild);
}
function starSvg(fill) { // fill: 1 llena, 0.5 media, 0 vacía
  const gray = '<path class="rv-star-gray" d="' + STAR_PATH + '"/>';
  const gold = '<path class="rv-star-gold" d="' + STAR_PATH + '"' + (fill < 1 ? ' clip-path="url(#rv-half)"' : "") + "/>";
  return '<svg class="rv-star" viewBox="0 0 24 24" aria-hidden="true">' + (fill < 1 ? gray : "") + (fill > 0 ? gold : "") + "</svg>";
}
function renderReviews() {
  const track = $("#rv-track");
  starDefs();
  D.reviews.forEach((r) => {
    const card = el("article", "rv-card");
    const stars = el("p", "rv-stars");
    let html = "";
    for (let i = 1; i <= 5; i++) html += starSvg(r.stars >= i ? 1 : r.stars >= i - 0.5 ? 0.5 : 0);
    stars.innerHTML = html;
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", `${String(r.stars).replace(".", ",")} de 5 estrellas`);
    card.append(stars, el("p", "rv-text", r.text), el("p", "rv-name", r.name));
    track.append(card);
  });
}

// Una tarjeta de portada. Si el item trae `back`, es una carta que gira
// (<button aria-pressed> con frente y reverso); si no, una tarjeta fija
// (div.tile, solo hover). Así, cuando llegue un reverso, basta con añadir
// `back` (+ `backAlt`) en data.js. La usan los cursos y la caja Penthouse.
function coverCard(item, extraClass = "") {
  const cls = (c) => c + (extraClass ? " " + extraClass : "");
  if (!item.back) {
    const tile = el("div", cls("tile"));
    const cover = el("span", "cover");
    cover.append(smartImg(item.img, item.name, null, true));
    tile.append(cover, el("span", "cover-name", item.name));
    return tile;
  }

  const btn = el("button", cls("flip-card"));
  btn.type = "button";
  btn.setAttribute("aria-pressed", "false");

  const inner = el("span", "flip-inner");

  // Frente: solo la portada (sin indicador de "gira").
  const front = el("span", "flip-face flip-front cover");
  front.append(smartImg(item.img, item.name, null, true));

  // Reverso: SOLO la imagen diseñada por Omar, mismo tamaño/recorte/esquinas
  // que la portada. Eager (no lazy) para que ya esté cargada al girar; el
  // texto que trae va como alt. Si no existe, caja gris con su nombre.
  const back = el("span", "flip-face flip-back cover");
  back.setAttribute("aria-hidden", "true");
  const backImg = smartImg(item.back, item.backAlt || item.name);
  backImg.fetchPriority = "low"; // que no compita con el hero
  back.append(backImg);

  inner.append(front, back);
  // El nombre queda fuera de la parte que gira: siempre visible bajo la carta.
  btn.append(inner, el("span", "cover-name", item.name));
  return btn;
}

function renderCourses() {
  const grid = $("#course-grid");
  D.courses.forEach((c) => grid.append(coverCard(c, c.bonus ? "is-bonus" : "")));
}

// Precarga + decodifica todos los reversos al cargar la página, para que el primer
// giro no parpadee (un <img> oculto en 3D puede no decodificarse hasta verse).
function preloadBacks() {
  $$(".flip-back img").forEach((img) => {
    const decode = () => img.decode && img.decode().catch(() => {});
    if (img.complete) decode();
    else img.addEventListener("load", decode, { once: true });
  });
}

// Caja Penthouse: mismas tarjetas que los cursos (giran solo las que traen
// `back`). La primera va sola y grande (.tile-main).
function renderPenthouseBox() {
  const p = D.penthouseLabel;
  $("#pent-label").append(el("strong", null, p.label), el("span", "pent-sep", " · "), el("span", "pent-sub", p.sub));
  const grid = $("#pent-grid");
  D.penthouseItems.forEach((item, i) => grid.append(coverCard(item, i === 0 ? "tile-main" : "")));
}

const money = (n) => "$" + Number(n).toLocaleString("en-US"); // 2200 → "$2,200"

// "¡Solo 5 plazas disponibles!" / "¡Solo 1 plaza disponible!" / "¡Cupos llenos!"
function spotsText(students, capacity) {
  const left = Math.max(0, capacity - students);
  if (left === 0) return "¡Cupos llenos!";
  return left === 1 ? "¡Solo 1 plaza disponible!" : `¡Solo ${left} plazas disponibles!`;
}

// Lista con puntos blancos (+ bonus con su etiqueta) y botón: común a los dos planes.
function planListAndCta(card, plan, btnClass) {
  const list = el("ul", "plan-list");
  plan.features.forEach((f) => {
    const li = el("li");
    li.append(el("span", "plan-dot"), el("span", null, f));
    list.append(li);
  });
  (plan.bonus || []).forEach((f) => {
    const li = el("li", "is-bonus");
    li.append(el("span", "plan-dot"), el("span", "plan-bonus-tag", "Bonus"), el("span", null, f));
    list.append(li);
  });
  const cta = el("a", "btn " + btnClass + " plan-cta", plan.cta);
  cta.href = plan.link;
  // Links externos (Tally, Skool) se abren en otra pestaña para no perder la página
  if (/^https?:/.test(plan.link)) { cta.target = "_blank"; cta.rel = "noopener"; }
  // Formulario de Tally en una ventana propia con animación "pop" (ver openFormModal)
  if (plan.tallyId) {
    const warm = () => buildFormModal(plan.tallyId);
    ["pointerenter", "touchstart", "focus"].forEach((ev) => cta.addEventListener(ev, warm, { once: true, passive: true }));
    // Y si no, se precarga sola unos segundos después de abrir la página
    window.addEventListener("load", () => {
      const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1));
      setTimeout(() => idle(warm), 3000);
    });
    cta.addEventListener("click", (e) => {
      e.preventDefault();
      openFormModal(plan.tallyId, cta);
    });
  }
  const ctas = el("div", "plan-ctas");
  ctas.append(cta);
  // Botón de WhatsApp opcional (mismo tamaño y forma que el principal)
  if (plan.whatsapp) {
    const w = plan.whatsapp;
    const wa = el("a", "btn btn-whatsapp plan-cta");
    wa.href = `https://wa.me/${w.phone}?text=${encodeURIComponent(w.message)}`;
    wa.target = "_blank"; wa.rel = "noopener";
    wa.innerHTML = WA_ICON;
    wa.append(el("span", null, w.label));
    ctas.append(wa);
  }
  card.append(el("span", "plan-divider"), list, ctas);
}

// Logo de WhatsApp (SVG, toma el color del texto del botón)
const WA_ICON = '<svg class="wa-icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.99 6.67 2.77a9.37 9.37 0 0 1 2.77 6.68c0 5.2-4.24 9.43-9.45 9.43m8.04-17.47A11.3 11.3 0 0 0 12.04.7C5.78.7.68 5.8.68 12.06c0 2 .52 3.96 1.52 5.68L.6 23.3l5.7-1.5a11.33 11.33 0 0 0 5.43 1.39h.01c6.26 0 11.36-5.1 11.36-11.36 0-3.03-1.18-5.89-3.33-8.03"/></svg>';

function penthouseCard(p) {
  const card = el("article", "plan plan-penthouse");

  const top = el("div", "plan-top");
  const cap = el("span", "plan-pill plan-cap");
  cap.append(el("strong", "plan-cap-num", `${p.students}/${p.capacity}`), el("span", null, "alumnos"));
  top.append(cap, el("p", "plan-urgency", spotsText(p.students, p.capacity)));

  const prices = el("div", "plan-prices");
  const now = el("p", "plan-price");
  now.append(el("s", "plan-old", money(p.anchor)), el("span", "plan-amount", money(p.price)), el("span", "plan-period", p.period));
  const save = el("span", "plan-pill plan-save");
  save.append(el("strong", null, money(p.anchor - p.price)), el("span", null, "ahorrados"));
  prices.append(now, save);

  card.append(top, el("h3", "plan-name", p.name), prices);
  planListAndCta(card, p, "btn-penthouse");
  return card;
}

function studioCard(p) {
  const card = el("article", "plan plan-studio");
  const prices = el("div", "plan-prices");
  const now = el("p", "plan-price");
  now.append(el("span", "plan-amount", money(p.price)), el("span", "plan-note", p.note));
  prices.append(now);
  if (p.tagline) card.append(el("p", "plan-tagline", p.tagline));
  card.append(el("h3", "plan-name", p.name), prices);
  planListAndCta(card, p, "btn-studio");
  return card;
}

function renderPricing() {
  const plans = $("#plans");
  plans.append(
    penthouseCard(D.pricing.penthouse),
    el("span", "plans-or", ""), // espacio vacío: mantiene la posición original, sin la "o"
    studioCard(D.pricing.studio),
  );
}

function renderFooter() {
  const f = $("#footer");
  const logo = el("a", "footer-logo");
  logo.href = "#top";
  logo.setAttribute("aria-label", "Volver arriba");
  logo.append(smartImg(D.nav.logo, D.footer.owner, "logo-img"));

  const socials = el("nav", "footer-socials");
  socials.setAttribute("aria-label", "Redes sociales");
  D.footer.socials.forEach((s) => {
    const a = el("a", null, s.label);
    a.href = s.href;
    if (/^https?:/.test(s.href)) { a.target = "_blank"; a.rel = "noopener"; }
    socials.append(a);
  });

  f.append(logo, el("p", "footer-copy", `© ${D.footer.year} ${D.footer.owner}`), socials);
}

/* ---------- 3. Cilindro 3D de testimonios -------------------------------- */
// Las tarjetas ocupan ranuras de un arco (--o = -2…2, 0 = frente; ver CSS).
// El arco no cierra la vuelta (5 × 35° = 175°), así que la tarjeta que da la
// vuelta no puede deslizarse: cruzaría por delante. Esa sale por su lado
// hasta quedar oculta y reaparece por el otro (ver `place()`).
function initCylinder() {
  const root = $("#cyl");
  const stage = $("#cyl-stage");
  const ring = $("#cyl-ring");
  const cards = $$(".cyl-card", ring);
  const dots = $$(".cyl-dot", root);
  const N = cards.length;              // sale de data.js: 4 hoy, 5 con Pedro
  const MS = 450; // = transición de .cyl-card
  const LO = Math.floor((N - 1) / 2);  // ranuras de -LO a N-1-LO (5 → -2…2, 4 → -1…2)
  let pos = 0;

  const active = () => ((pos % N) + N) % N;
  const wrap = (o) => ((((o + LO) % N) + N) % N) - LO;
  const videoOf = (card) => $("video", card);
  const slot = cards.map((_, i) => wrap(i)); // ranura lógica de cada tarjeta
  const snapTimers = [];

  function pauseAll() {
    cards.forEach((c) => { const v = videoOf(c); if (v && !v.paused) v.pause(); });
  }

  // Pinta una tarjeta en la ranura `o` (puede salirse del rango un momento).
  // Solo se ven la del frente y las ±1; el resto queda oculta detrás.
  function setSlot(card, o, animate = true) {
    if (!animate) card.classList.add("no-anim");
    card.style.setProperty("--o", o);
    card.classList.toggle("is-hidden", Math.abs(o) >= 2);
    if (!animate) { card.getBoundingClientRect(); card.classList.remove("no-anim"); }
  }

  // Mueve la tarjeta i de su ranura p a la nueva t al girar `delta` pasos.
  function place(i, p, t, delta) {
    const card = cards[i];
    if (snapTimers[i]) {                      // giro rápido: aún iba saliendo
      clearTimeout(snapTimers[i]);
      snapTimers[i] = null;
      setSlot(card, p, false);
    }
    if (p - delta === t) {
      setSlot(card, t);                       // movimiento directo por el arco
    } else if (Math.abs(p) <= 1) {
      setSlot(card, p - delta);               // visible: sale por su lado…
      snapTimers[i] = setTimeout(() => {      // …y salta al otro lado
        snapTimers[i] = null;
        if (Math.abs(t) >= 2) setSlot(card, t, false);              // destino oculto: salto directo
        else { setSlot(card, t + delta, false); setSlot(card, t); } // destino visible (pocas tarjetas): entra por el arco
      }, MS);
    } else {
      setSlot(card, t + delta, false);        // oculta: aparece por el otro lado…
      setSlot(card, t);                       // …y entra por el arco
    }
  }

  function update() {
    const a = active();
    cards.forEach((c, i) => {
      const front = i === a;
      const name = D.testimonials[i].name;
      c.classList.toggle("is-front", front);
      c.tabIndex = front ? 0 : -1;
      c.setAttribute("aria-label", front ? `Testimonio de ${name}: reproducir o pausar` : `Ver testimonio de ${name}`);
    });
    dots.forEach((d, i) => d.setAttribute("aria-current", i === a ? "true" : "false"));
  }

  function go(delta) {
    if (!delta) return;
    pauseAll(); // al girar se pausa el video que sonaba
    pos += delta;
    cards.forEach((_, i) => {
      const p = slot[i];
      slot[i] = wrap(p - delta);
      place(i, p, slot[i], delta);
    });
    update();
  }

  function goTo(i) {
    let d = i - active();
    if (d > N / 2) d -= N;
    if (d < -N / 2) d += N;
    go(d);
  }

  function togglePlay(card) {
    const v = videoOf(card);
    if (!v || card.classList.contains("is-missing")) return;
    if (v.paused) { pauseAll(); v.play().catch(() => {}); } else v.pause();
  }

  // Arrastre / swipe (touch y mouse). Sin pointer capture para no robarle el
  // click a la tarjeta; si hubo arrastre, se ignora el click que llega después.
  let startX = null;
  let dragged = false;
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    startX = e.clientX;
    dragged = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (startX !== null && Math.abs(e.clientX - startX) > 8) dragged = true;
  });
  window.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  });
  window.addEventListener("pointercancel", () => { startX = null; });
  stage.addEventListener("dragstart", (e) => e.preventDefault());

  cards.forEach((card, i) => {
    card.addEventListener("click", () => {
      if (dragged) { dragged = false; return; }
      if (i === active()) togglePlay(card);
      else goTo(i);
    });
  });

  $(".cyl-prev", root).addEventListener("click", () => go(-1));
  $(".cyl-next", root).addEventListener("click", () => go(1));
  dots.forEach((d, i) => d.addEventListener("click", () => goTo(i)));

  // Flechas del teclado: cuando el foco está dentro del cilindro, o cuando el
  // cilindro está a la vista y el foco no está en otro control con flechas.
  let inView = false;
  new IntersectionObserver(([e]) => { inView = e.intersectionRatio >= 0.5; }, { threshold: [0, 0.5, 1] })
    .observe(stage);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const focus = document.activeElement;
    const inside = root.contains(focus);
    const free = !focus || focus === document.body;
    if (!inside && !(free && inView)) return;
    e.preventDefault();
    go(e.key === "ArrowRight" ? 1 : -1);
    if (inside) cards[active()].focus({ preventScroll: true });
  });

  cards.forEach((c, i) => setSlot(c, slot[i], false));
  update();
}

/* ---------- 4. Carrusel horizontal de reseñas ---------------------------- */
// scroll-snap nativo + botones < > + arrastre con mouse (el dedo y el
// trackpad ya mueven el scroll de forma nativa).
function initReviews() {
  const track = $("#rv-track");
  const prev = $(".rv-prev");
  const next = $(".rv-next");
  const cards = [...track.children];
  const behavior = () => (reduceMotion.matches ? "auto" : "smooth");

  const step = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return cards[0].getBoundingClientRect().width + gap;
  };

  function updateButtons() {
    const max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  }

  prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: behavior() }));
  next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: behavior() }));
  track.addEventListener("scroll", updateButtons, { passive: true });
  window.addEventListener("resize", updateButtons);

  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); next.click(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev.click(); }
  });

  // Arrastre con mouse: se apaga el snap mientras se arrastra y al soltar se
  // alinea a la tarjeta más cercana.
  let drag = null;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, left: track.scrollLeft, moved: false };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    if (!drag.moved) { drag.moved = true; track.classList.add("is-dragging"); }
    track.scrollLeft = drag.left - dx;
  });
  window.addEventListener("pointerup", () => {
    if (!drag) return;
    const wasMoved = drag.moved;
    drag = null;
    if (!wasMoved) return;
    const target = Math.round(track.scrollLeft / step()) * step();
    track.classList.remove("is-dragging");
    track.scrollTo({ left: target, behavior: behavior() });
  });
  track.addEventListener("dragstart", (e) => e.preventDefault());

  updateButtons();
}

/* ---------- 5. Tarjetas de cursos que giran ------------------------------ */
// Cada tarjeta es un <button aria-pressed>; Enter/Espacio funcionan solos.
function initFlipCards() {
  $$(".flip-card").forEach((btn) => {
    const front = $(".flip-front", btn);
    const back = $(".flip-back", btn);
    btn.addEventListener("click", () => {
      const flipped = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(flipped));
      front.setAttribute("aria-hidden", String(flipped));
      back.setAttribute("aria-hidden", String(!flipped));
    });
  });
}

/* ---------- 6. Fade-in de secciones -------------------------------------- */
function initReveal() {
  const items = $$(".reveal");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    items.forEach((n) => n.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  items.forEach((n) => io.observe(n));
}

/* ---------- Arranque ----------------------------------------------------- */
// Un solo video suena a la vez en toda la página (hero + testimonios).
document.addEventListener("play", (e) => {
  $$("video").forEach((v) => { if (v !== e.target && !v.paused) v.pause(); });
  // y pausa el video de YouTube del hero si está sonando
  const yt = $(".yt-frame");
  if (yt && yt.contentWindow) yt.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', "*");
}, true);

renderStatic();
renderHero();
renderTestimonials();
renderReviews();
renderCourses();
renderPenthouseBox();
renderPricing();
renderFooter();

initCylinder();
initReviews();
initFlipCards();
preloadBacks();
initReveal();


/* ---------------------------------------------------------------------------
   Ventana del formulario (Tally dentro de un iframe) con animación pop.
   Cierra con la X, tocando fuera o con Escape. Bloquea el scroll de fondo.
   --------------------------------------------------------------------------- */
// Arma la ventana (oculta) y empieza a cargar el formulario. Se llama antes de
// que la persona haga clic (al pasar el mouse / tocar el botón, o en tiempo
// libre), así al abrir el formulario ya está listo y no se traba.
function buildFormModal(formId) {
  let modal = document.getElementById("form-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "form-modal";
    modal.className = "fmodal";
    modal.hidden = true;           // se crea oculta; solo se muestra en openFormModal
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Aplicación a The Penthouse");
    modal.innerHTML =
      '<div class="fmodal-backdrop" data-close></div>' +
      '<div class="fmodal-card">' +
        '<button class="fmodal-close" type="button" aria-label="Cerrar" data-close>&times;</button>' +
        introMarkup() +
        '<div class="fmodal-loading">Cargando…</div>' +
        '<div class="fmodal-clip"><iframe class="fmodal-frame" title="Aplicación a The Penthouse" loading="eager"></iframe></div>' +
      '</div>';
    document.body.append(modal);
    modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeFormModal(); });
    // Pantalla previa → cuestionario
    modal.querySelector(".fintro-start").addEventListener("click", () => {
      modal.classList.add("is-started");
      setTimeout(() => modal.querySelector(".fmodal-close").focus({ preventScroll: true }), 50);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("is-open")) closeFormModal(); });
    const frame = modal.querySelector(".fmodal-frame");
    frame.addEventListener("load", () => modal.classList.add("is-loaded"));
    // Modo normal: el script de Tally (iframe-resizer) estira el iframe a la altura
    // completa del formulario y el scroll lo hace .fmodal-clip con NUESTRA barra.
    // Respaldo: si no se estira, el formulario hace scroll por dentro (barra escondida).
    frame.src = "https://tally.so/embed/" + formId + "?transparentBackground=1&dynamicHeight=1";
    const clip = modal.querySelector(".fmodal-clip");
    const checkSize = () => {
      if (frame.getBoundingClientRect().height > clip.clientHeight + 4) modal.classList.add("is-dynamic");
    };
    // Revisa si Tally ya estiró el iframe (al cargar, al cambiar de tamaño y por unos segundos)
    if ("ResizeObserver" in window) { modal._ro = new ResizeObserver(checkSize); modal._ro.observe(frame); }
    window.addEventListener("message", checkSize);
    // Revisión corta cada vez que se abre (mientras está oculta no se puede medir)
    modal._watch = () => {
      clearInterval(modal._poll);
      let tries = 0;
      modal._poll = setInterval(() => { checkSize(); if (++tries > 40 || modal.classList.contains("is-dynamic")) clearInterval(modal._poll); }, 250);
    };
    const runTally = () => { try { window.Tally.loadEmbeds(); } catch (err) {} };
    if (window.Tally && window.Tally.loadEmbeds) runTally();
    else {
      const s = document.createElement("script");
      s.src = "https://tally.so/widgets/embed.js";
      s.onload = runTally;
      document.head.append(s);
    }
  }
  return modal;
}

function openFormModal(formId, opener) {
  const modal = buildFormModal(formId);
  // Ningún video corriendo detrás mientras se llena el formulario
  $$("video").forEach((v) => { if (!v.paused) v.pause(); });
  modal._watch();
  modal._opener = opener || null;
  document.documentElement.classList.add("no-scroll");
  modal.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add("is-open")));
  setTimeout(() => modal.querySelector(".fmodal-close").focus({ preventScroll: true }), 50);
}

function closeFormModal() {
  const modal = document.getElementById("form-modal");
  if (!modal) return;
  modal.classList.remove("is-open");
  document.documentElement.classList.remove("no-scroll");
  const done = () => { modal.hidden = true; };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) done();
  else setTimeout(done, 260);
  if (modal._opener) modal._opener.focus({ preventScroll: true });
}


/* Pantalla previa al cuestionario (título, cupos, cómo funciona, botón) */
function introMarkup() {
  const p = D.pricing.penthouse;
  const left = Math.max(0, p.capacity - p.students);
  return (
    '<div class="fintro">' +
      '<p class="fintro-kicker">Aplicación</p>' +
      '<h2 class="fintro-title">The Penthouse</h2>' +
      '<p class="fintro-lead">Solo ' + p.capacity + ' personas pueden estar dentro al mismo tiempo, para que cada clase sea 100% personal y hecha para tu meta.</p>' +
      '<div class="fintro-spots"><span class="fintro-pill"><strong>' + p.students + '/' + p.capacity + '</strong> alumnos</span>' +
        '<span class="fintro-left">' + spotsText(p.students, p.capacity) + '</span></div>' +
      '<ol class="fintro-steps">' +
        '<li><span>1</span><div><strong>Respondes unas preguntas</strong> sobre ti y tu meta. Toma unos 3 minutos.</div></li>' +
        '<li><span>2</span><div><strong>Omar te escribe por WhatsApp</strong> en menos de 24 horas.</div></li>' +
        '<li><span>3</span><div><strong>' + (left > 0 ? 'Si hay cupo, empiezas de una vez.' : 'Quedas en la lista de espera.') + '</strong> ' +
          (left > 0 ? 'Si no, te reservamos un lugar en la lista de espera.' : 'Te avisamos apenas se libere un puesto.') + '</div></li>' +
      '</ol>' +
      '<button class="btn btn-solid fintro-start" type="button">Empezar cuestionario</button>' +
      '<p class="fintro-note">Aplicar no tiene ningún costo.</p>' +
    '</div>'
  );
}
