/* ESTUDIO LINE — comportamiento del sitio
   El contenido (obras, portada y contacto) NO se edita acá: está en
   content/obras.json y content/sitio.json, que se cargan desde el panel. */

// Categorías del menú "Proyectos" (fijas)
const CATEGORIAS = {
  residencial: "Residencial",
  comercial: "Comercial",
  corporativo: "Corporativo",
  construccion: "Construcción",
};

(async function () {
  const $ = (s, el = document) => el.querySelector(s);

  /* ---------- Carga del contenido ---------- */
  // El panel guarda las fotos como "/img/...": se pasan a relativas para que
  // funcionen igual en el dominio, en una vista previa o en una subcarpeta.
  const rel = (p) => String(p || "").replace(/^\/+/, "");
  const slug = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const getJSON = (url) => fetch(url, { cache: "no-cache" }).then((r) => { if (!r.ok) throw r; return r.json(); });

  let sitio, datos;
  try {
    [sitio, datos] = await Promise.all([getJSON("content/sitio.json"), getJSON("content/obras.json")]);
  } catch (e) {
    document.body.insertAdjacentHTML("afterbegin",
      `<p style="padding:120px 24px;text-align:center;color:#6b6b6b">No se pudo cargar el contenido del sitio.</p>`);
    return;
  }

  const usados = new Set();
  const OBRAS = (datos.obras || []).filter((o) => o && o.nombre).map((o) => {
    let id = slug(o.nombre) || "obra", n = 2;
    while (usados.has(id)) id = `${slug(o.nombre)}-${n++}`;
    usados.add(id);
    const fotos = (o.fotos || []).map(rel).filter(Boolean);
    return {
      id,
      nombre: esc(o.nombre),
      categoria: CATEGORIAS[o.categoria] ? o.categoria : "residencial",
      ubicacion: esc(o.ubicacion) || "—",
      finalizacion: esc(o.finalizacion) || "—",
      m2: o.m2 ? `${esc(o.m2)} m²` : "—",
      alcance: esc(o.alcance) || "—",
      portada: rel(o.portada) || fotos[0] || "",
      fotos,
    };
  });

  const SITE = {
    home: (sitio.portada || []).filter((h) => h && h.foto)
      .map((h) => ({ foto: rel(h.foto), celular: rel(h.celular), texto: esc(h.descripcion) })),
    contacto: {
      whatsapp: (sitio.whatsapp || []).filter(Boolean)
        .map((w) => ({ label: esc(w), numero: String(w).replace(/\D/g, "") })),
      email: esc(sitio.email),
      direccion: esc(sitio.direccion),
      mapa: `https://maps.google.com/?q=${encodeURIComponent(sitio.direccion || "")}`,
      instagram: esc(String(sitio.instagram || "").replace(/^@/, "")),
    },
  };
  // La página se elige con "#": proyectos.html#residencial, obra.html#obra-residencial-01
  // (también acepta el formato viejo ?cat= / ?id=)
  const q = new URLSearchParams(location.search);
  const hash = decodeURIComponent(location.hash.slice(1));
  const params = { get: (k) => hash || q.get(k) };
  addEventListener("hashchange", () => location.reload());
  const page = document.body.dataset.page; // home | proyectos | obra

  const ICON = {
    chevron: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M2 4l4 4 4-4"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M15 3L6 12l9 9"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M9 3l9 9-9 9"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.3c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.4.7 1 1.4 1.7 1.9.4.3.9.5 1.3.7.2.1.4 0 .5-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .5-.2 1.2-.7 1.5-.6.4-1.4.5-2.3.2-1.8-.6-3.4-1.8-4.5-3.4-.6-.9-1-1.8-1-2.7 0-.6.2-1.1.6-1.5z" fill="currentColor" stroke="none"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor"/></svg>',
  };

  /* ---------- Encabezado, pie y panel de contacto (iguales en todas las páginas) ---------- */
  const obraActual = page === "obra" ? OBRAS.find((x) => x.id === params.get("id")) : null;
  const currentCat =
    page === "proyectos" ? (CATEGORIAS[params.get("cat")] ? params.get("cat") : "todos")
    : obraActual ? obraActual.categoria : null;
  const menu = Object.entries(CATEGORIAS)
    .map(([k, v]) => `<li><a href="proyectos.html#${k}"${k === currentCat ? ' aria-current="page"' : ""}>${v}</a></li>`)
    .join("");

  document.body.insertAdjacentHTML("afterbegin", `
    <header class="site-header">
      <a class="logo" href="index.html" aria-label="Estudio Line — inicio"><img src="img/logo/line.svg" alt="Line"></a>
      <nav class="dropdown">
        <button class="nav-link" aria-expanded="false" aria-haspopup="true"><span class="nl-text">Proyectos</span> ${ICON.chevron}<span class="nl-x" aria-hidden="true">${ICON.close}</span></button>
        <ul class="dropdown-menu">${menu}</ul>
      </nav>
    </header>`);

  const c = SITE.contacto;
  document.body.insertAdjacentHTML("beforeend", `
    <footer class="site-footer">
      <span class="copyright">© ${new Date().getFullYear()} Estudio Line</span>
      <button class="nav-link js-contact">Contacto</button>
    </footer>
    <div class="contact-backdrop js-contact-close"></div>
    <aside class="contact-panel" aria-label="Contacto" aria-hidden="true">
      <div class="cp-top">
        <span class="cp-brand">Estudio Line</span>
        <button class="cp-close js-contact-close" aria-label="Cerrar">${ICON.close}</button>
      </div>
      <div class="cp-body">
        <h2 class="cp-title">Contacto</h2>
        <ul class="cp-list">
          <li>${ICON.whatsapp}<span class="cp-label">WhatsApp</span>${c.whatsapp
            .map((w) => `<a href="https://wa.me/${w.numero}" target="_blank" rel="noopener">${w.label}</a>`)
            .join("")}</li>
          <li>${ICON.mail}<span class="cp-label">Email</span><a href="mailto:${c.email}">${c.email}</a></li>
          <li>${ICON.pin}<span class="cp-label">Estudio</span><a href="${c.mapa}" target="_blank" rel="noopener">${c.direccion}</a></li>
          <li>${ICON.ig}<span class="cp-label">Instagram</span><a href="https://instagram.com/${c.instagram}" target="_blank" rel="noopener">@${c.instagram}</a></li>
        </ul>
      </div>
    </aside>`);

  // Menú desplegable
  const dd = $(".dropdown");
  const ddBtn = $(".nav-link", dd);
  // En celular/tablet el menú es de pantalla completa y se abre/cierra tocando
  const mobile = matchMedia("(max-width: 900px)");
  const setDD = (open) => {
    dd.classList.toggle("open", open);
    ddBtn.setAttribute("aria-expanded", open);
    ddBtn.setAttribute("aria-label", open && mobile.matches ? "Cerrar menú" : "Proyectos");
    const full = open && mobile.matches;
    document.body.classList.toggle("menu-open", full);
    document.documentElement.style.overflow = full ? "hidden" : "";
  };
  const canHover = matchMedia("(hover: hover)").matches;
  ddBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = dd.classList.contains("open");
    setDD(mobile.matches || !canHover ? !isOpen : true);
  });
  if (canHover) {
    dd.addEventListener("mouseenter", () => { if (!mobile.matches) setDD(true); });
    dd.addEventListener("mouseleave", () => { if (!mobile.matches) setDD(false); });
  }
  mobile.addEventListener("change", () => setDD(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setDD(false); });
  document.addEventListener("click", (e) => { if (!dd.contains(e.target)) setDD(false); });

  // Panel de contacto
  const panel = $(".contact-panel");
  const setContact = (open) => {
    document.body.classList.toggle("contact-open", open);
    panel.setAttribute("aria-hidden", !open);
  };
  document.querySelectorAll(".js-contact").forEach((b) => b.addEventListener("click", () => setContact(true)));
  document.querySelectorAll(".js-contact-close").forEach((b) => b.addEventListener("click", () => setContact(false)));

  /* ---------- Recuadros de muestra para obras sin fotos ---------- */
  const TONES = ["#e9e5df", "#dcd6cd", "#e4e1dc", "#d3cec6", "#ebe8e3", "#cfc9c0"];
  const placeholder = (i, label) =>
    `<div class="ph" style="background:${TONES[i % TONES.length]}">${label}</div>`;
  const imgOrPh = (src, i, alt, label = "Foto") =>
    src ? `<img src="${src}" alt="${alt}" loading="lazy">` : placeholder(i, label);

  /* ---------- Portada ---------- */
  if (page === "home") {
    const hero = $(".hero");
    const dots = $(".hero-dots");
    // Cada foto puede ser "ruta.jpg" o { foto: "ruta.jpg", celular: "vertical.jpg", texto: "descripción" }
    SITE.home.forEach((item, i) => {
      const s = typeof item === "string" ? { foto: item } : item;
      // Rutas completas: dentro de una variable CSS, una ruta relativa se leería desde la carpeta css/
      const abs = (p) => new URL(p, location.href).href;
      const vars = `--bg:url('${abs(s.foto)}');${s.celular ? `--bg-m:url('${abs(s.celular)}');` : ""}`;
      const alt = s.texto || "Obra de Estudio Line";
      hero.insertAdjacentHTML("beforeend", `<div class="hero-slide" role="img" aria-label="${alt}" style="${vars}"></div>`);
      dots.insertAdjacentHTML("beforeend", `<button aria-label="Ver imagen ${i + 1}"></button>`);
    });
    const slides = hero.querySelectorAll(".hero-slide");
    const dotBtns = dots.querySelectorAll("button");
    let cur = 0, timer;
    const show = (n) => {
      cur = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("active", i === cur));
      dotBtns.forEach((d, i) => d.classList.toggle("active", i === cur));
      clearInterval(timer);
      timer = setInterval(() => show(cur + 1), 6000);
    };
    dotBtns.forEach((d, i) => d.addEventListener("click", () => show(i)));
    if (slides.length < 2) dots.hidden = true;
    show(0);
  }

  /* ---------- Listado de obras por categoría ---------- */
  if (page === "proyectos") {
    const cat = CATEGORIAS[currentCat] ? currentCat : null;
    const lista = cat ? OBRAS.filter((o) => o.categoria === cat) : OBRAS;
    document.title = `${cat ? CATEGORIAS[cat] : "Proyectos"} — Estudio Line`;
    $(".page-label").textContent = cat ? CATEGORIAS[cat] : "Todos los proyectos";
    const grid = $(".grid-obras");
    if (!lista.length) {
      grid.outerHTML = `<p class="empty">Próximamente.</p>`;
    } else {
      grid.innerHTML = lista
        .map((o, i) => `
          <a class="card" href="obra.html#${o.id}">
            ${imgOrPh(o.portada || o.fotos[0], i, o.nombre, "")}
            <span class="card-title">${o.nombre}</span>
          </a>`)
        .join("");
    }
  }

  /* ---------- Ficha de obra ---------- */
  if (page === "obra") {
    const o = obraActual;
    const main = $("main");
    if (!o) {
      main.innerHTML = `<p class="empty">No encontramos esta obra. <a href="proyectos.html" style="text-decoration:underline">Ver proyectos</a></p>`;
      return;
    }
    document.title = `${o.nombre} — Estudio Line`;
    $(".obra-info").innerHTML = `
      <h1>${o.nombre}</h1>
      <dl><dt>Categoría</dt><dd>${CATEGORIAS[o.categoria] || ""}</dd></dl>
      <dl><dt>Ubicación</dt><dd>${o.ubicacion}</dd></dl>
      <dl><dt>Finalización</dt><dd>${o.finalizacion}</dd></dl>
      <dl><dt>Superficie</dt><dd>${o.m2}</dd></dl>
      <dl><dt>Alcance</dt><dd>${o.alcance}</dd></dl>`;

    // Sin fotos todavía → 8 recuadros de muestra
    const fotos = o.fotos.length ? o.fotos : Array(8).fill("");
    const clases = layoutGaleria(fotos.length);
    $(".galeria").innerHTML = fotos
      .map((src, i) => `<button class="${clases[i]}" data-i="${i}" aria-label="Ver foto ${i + 1} en pantalla completa">${imgOrPh(src, i, `${o.nombre} — foto ${i + 1}`, `Foto ${i + 1}`)}</button>`)
      .join("");

    // Navegación: volver a la categoría y pasar a la siguiente obra de la misma categoría
    const hermanas = OBRAS.filter((x) => x.categoria === o.categoria);
    const sig = hermanas.length > 1 ? hermanas[(hermanas.indexOf(o) + 1) % hermanas.length] : null;
    $(".obra-nav").innerHTML = `
      <a href="proyectos.html#${o.categoria}">← ${CATEGORIAS[o.categoria]}</a>
      ${sig ? `<a href="obra.html#${sig.id}">Siguiente obra →</a>` : ""}`;

    initLightbox(fotos, o.nombre);
  }

  /* ---------- Galería irregular que siempre cierra la última fila ----------
     Las fotos se agrupan en bloques de 4 columnas × 2 filas; cada bloque
     se llena por completo, así nunca quedan huecos al final. */
  function layoutGaleria(n) {
    const BLOQUES = {
      1: ["g-full"],
      2: ["g-big", "g-big"],
      3: ["g-big", "g-tall", "g-tall"],
      4: ["g-tall", "g-big", "", ""],
      5: ["g-big", "", "", "", ""],
      "5b": ["", "", "g-big", "", ""],
    };
    const ciclo = [5, 3, 4, 3];
    const out = [];
    let rest = n, k = 0, espejo = false;
    while (rest > 0) {
      let s = rest <= 5 ? rest : ciclo[k++ % ciclo.length];
      if (rest > 5 && rest - s === 1) s = s === 5 ? 4 : s + 1; // evita dejar 1 sola foto al final
      const key = s === 5 && espejo ? "5b" : s;
      if (s === 5) espejo = !espejo;
      out.push(...BLOQUES[key]);
      rest -= s;
    }
    return out;
  }

  /* ---------- Pantalla completa con flechas ---------- */
  function initLightbox(fotos, nombre) {
    document.body.insertAdjacentHTML("beforeend", `
      <div class="lightbox" role="dialog" aria-modal="true" aria-label="Galería">
        <div class="lb-stage"></div>
        <button class="lb-btn lb-prev" aria-label="Anterior">${ICON.left}</button>
        <button class="lb-btn lb-next" aria-label="Siguiente">${ICON.right}</button>
        <button class="lb-btn lb-close" aria-label="Cerrar">${ICON.close}</button>
        <div class="lb-count" aria-live="polite"></div>
      </div>`);
    const lb = $(".lightbox");
    const stage = $(".lb-stage", lb);
    let cur = 0;
    const render = () => {
      stage.innerHTML = fotos[cur]
        ? `<img src="${fotos[cur]}" alt="${nombre} — foto ${cur + 1}">`
        : placeholder(cur, `Foto ${cur + 1}`);
      $(".lb-count", lb).textContent = `${cur + 1} / ${fotos.length}`;
    };
    const go = (n) => { cur = (n + fotos.length) % fotos.length; render(); };
    const open = (i) => { cur = i; render(); lb.classList.add("open"); document.body.style.overflow = "hidden"; };
    const close = () => { lb.classList.remove("open"); document.body.style.overflow = ""; };

    $(".galeria").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-i]");
      if (b) open(+b.dataset.i);
    });
    $(".lb-prev", lb).addEventListener("click", () => go(cur - 1));
    $(".lb-next", lb).addEventListener("click", () => go(cur + 1));
    $(".lb-close", lb).addEventListener("click", close);
    stage.addEventListener("click", (e) => { if (e.target === stage) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "ArrowLeft") go(cur - 1);
      if (e.key === "ArrowRight") go(cur + 1);
      if (e.key === "Escape") close();
    });
    // Deslizar con el dedo en el celular
    let x0 = null;
    lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setContact(false); });
})();
