/**
 * Lógica de la página. Todo el contenido dinámico se construye con DOM
 * (createElement + textContent), nunca con innerHTML, así que los datos que
 * vienen de la API no pueden inyectar HTML ni scripts.
 */
(function () {
  "use strict";

  const cfg = window.PORTFOLIO_CONFIG;
  const api = window.PortfolioAPI;
  const $ = (sel, root = document) => root.querySelector(sel);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** Crea un elemento: el(tag, {class, text, attrs…}, ...hijos) */
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) if (c != null) node.append(c);
    return node;
  }

  function icon(id) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#" + id);
    svg.append(use);
    return svg;
  }

  /* ---------------------------------------------------------
     Tema claro / oscuro
     --------------------------------------------------------- */
  function initTheme() {
    const root = document.documentElement;
    const meta = $('meta[name="theme-color"]');
    const apply = (t) => {
      root.setAttribute("data-theme", t);
      if (meta) meta.setAttribute("content", t === "dark" ? "#0b1020" : "#f6f7fd");
    };
    apply(root.getAttribute("data-theme") || "dark");
    $("#themeToggle").addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem("theme", next); } catch (_) { /* modo privado */ }
    });
  }

  /* ---------------------------------------------------------
     Navegación: menú móvil, sombra al hacer scroll, link activo
     --------------------------------------------------------- */
  function initNav() {
    const header = $(".site-header");
    const toggle = $("#navToggle");
    const links = $("#navLinks");

    const setOpen = (open) => {
      links.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    };
    toggle.addEventListener("click", () => setOpen(!links.classList.contains("is-open")));
    links.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const map = new Map();
    links.querySelectorAll("a").forEach((a) => map.set(a.getAttribute("href").slice(1), a));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          map.forEach((a) => a.classList.remove("is-active"));
          const a = map.get(entry.target.id);
          if (a) a.classList.add("is-active");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------------------------------------------------------
     Contenido estático desde config.js
     --------------------------------------------------------- */
  function renderProfile() {
    document.title = `${cfg.nombre} · ${cfg.roles[0] || "Portafolio"}`;
    $("#brandMark").textContent = cfg.iniciales;
    $("#heroName").textContent = cfg.nombre;
    $("#footName").textContent = cfg.nombre;
    $("#heroSummary").textContent = cfg.resumen;
    $("#typedStatic").textContent = cfg.roles.join(", ");
    $("#year").textContent = new Date().getFullYear();

    // Foto con respaldo de iniciales si el archivo no existe
    const avatar = $("#avatar");
    const img = $("#avatarImg");
    $("#avatarFallback").textContent = cfg.iniciales;
    img.addEventListener("error", () => { img.hidden = true; avatar.classList.add("is-fallback"); });
    img.src = cfg.foto;

    const about = $("#aboutText");
    cfg.bio.forEach((p) => about.append(el("p", { text: p })));
    $("#studyDegree").textContent = cfg.estudios.grado;
    $("#studyPlace").textContent = `${cfg.estudios.institucion} · ${cfg.estudios.periodo}`;

    const skills = $("#skillsList");
    cfg.habilidades.forEach((s, i) =>
      skills.append(el("li", { text: s, "data-aos": "fade-up", "data-aos-delay": String(Math.min(i * 40, 300)) }))
    );

    // Enlaces sociales y de contacto: solo los que tengan valor
    const c = cfg.contacto;
    const links = [
      { href: api.safeUrl(c.github), label: "GitHub", icon: "i-github", ext: true },
      { href: api.safeUrl(c.linkedin), label: "LinkedIn", icon: "i-linkedin", ext: true },
      { href: c.email ? "mailto:" + c.email : "", label: "Correo", icon: "i-mail", ext: false }
    ].filter((l) => l.href);

    const social = $("#heroSocial");
    const actions = $("#contactActions");
    links.forEach((l) => {
      const attrs = l.ext ? { target: "_blank", rel: "noopener noreferrer" } : {};
      social.append(el("li", {}, el("a", { href: l.href, "aria-label": l.label, title: l.label, ...attrs }, icon(l.icon))));
      actions.append(el("a", { class: "btn btn--ghost", href: l.href, ...attrs }, icon(l.icon), l.label));
    });
    if (!links.length) social.remove();
    if (!actions.children.length) actions.remove();
  }

  function initTyped() {
    const target = $("#typed");
    if (reduceMotion || typeof window.Typed !== "function") {
      target.textContent = cfg.roles[0]; // sin animación: texto fijo
      target.removeAttribute("aria-hidden");
      $("#typedStatic").remove();
      return;
    }
    new window.Typed("#typed", { strings: cfg.roles, typeSpeed: 55, backSpeed: 28, backDelay: 1800, loop: true, smartBackspace: true });
  }

  /* ---------------------------------------------------------
     Proyectos
     --------------------------------------------------------- */
  const state = { all: [], query: "", tech: null };
  const grid = $("#projectsGrid");
  const stateBox = $("#projectsState");
  const toolbar = $("#toolbar");

  function setBusy(b) { grid.setAttribute("aria-busy", String(b)); }

  function renderSkeletons(n = 3) {
    grid.replaceChildren(
      ...Array.from({ length: n }, () =>
        el("div", { class: "skeleton", "aria-hidden": "true" },
          el("div", { class: "skeleton__img" }),
          el("div", { class: "skeleton__body" }, el("div", { class: "skeleton__line" }), el("div", { class: "skeleton__line" }), el("div", { class: "skeleton__line" }))
        )
      )
    );
    stateBox.replaceChildren();
    toolbar.hidden = true;
    setBusy(true);
  }

  function showState(title, message, action) {
    grid.replaceChildren();
    toolbar.hidden = true;
    setBusy(false);
    const box = el("div", { class: "state", role: "status" }, el("h3", { text: title }), message);
    if (action) box.append(action);
    stateBox.replaceChildren(box);
  }

  function projectCard(p, i) {
    const media = el("div", { class: "project__media" + (p.imageFit === "contain" ? " is-contain" : "") });
    if (p.imageFit === "contain" && p.imageBg) media.style.background = p.imageBg;
    if (p.images[0]) {
      media.append(el("img", { src: p.images[0], alt: `Captura de ${p.title}`, loading: "lazy", decoding: "async" }));
    } else {
      media.append(el("div", { class: "project__ph", "aria-hidden": "true", text: p.title.charAt(0).toUpperCase() }));
    }

    const foot = el("div", { class: "project__foot" });
    if (p.repository) foot.append(el("a", { class: "btn btn--ghost btn--sm", href: p.repository, target: "_blank", rel: "noopener noreferrer" }, icon("i-github"), "Código"));
    if (p.demo) foot.append(el("a", { class: "btn btn--primary btn--sm", href: p.demo, target: "_blank", rel: "noopener noreferrer" }, "Demo", icon("i-external")));

    const card = el("article", { class: "project", "data-aos": "fade-up", "data-aos-delay": String(Math.min((i % 3) * 80, 240)) },
      media,
      el("div", { class: "project__body" },
        el("h3", { class: "project__title" }, el("button", { type: "button", "data-id": p.id, "aria-haspopup": "dialog", text: p.title })),
        el("p", { class: "project__desc", text: p.description || "Sin descripción." }),
        p.technologies.length ? el("ul", { class: "tags", "aria-label": "Tecnologías" }, p.technologies.map((t) => el("li", { class: "tag", text: t }))) : null,
        foot.children.length ? foot : null
      )
    );
    return card;
  }

  function filtered() {
    const q = state.query.trim().toLowerCase();
    return state.all.filter((p) => {
      if (state.tech && !p.technologies.includes(state.tech)) return false;
      if (!q) return true;
      return (p.title + " " + p.description + " " + p.technologies.join(" ")).toLowerCase().includes(q);
    });
  }

  function renderGrid() {
    const list = filtered();
    stateBox.replaceChildren();
    grid.replaceChildren(...list.map(projectCard));
    setBusy(false);
    $("#resultsStatus").textContent = `${list.length} ${list.length === 1 ? "proyecto" : "proyectos"}`;

    if (!list.length) {
      stateBox.append(el("div", { class: "state" }, el("h3", { text: "Sin resultados" }), el("p", { text: "Ningún proyecto coincide con tu búsqueda o filtro." })));
    }
    if (window.AOS) requestAnimationFrame(() => window.AOS.refreshHard());
  }

  function renderChips() {
    const counts = new Map();
    state.all.forEach((p) => p.technologies.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    const techs = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t)
      .slice(0, 10); // solo las tecnologías más usadas, para que la barra no crezca sin límite

    const chips = $("#filterChips");
    chips.replaceChildren();
    if (!techs.length) return;
    const mk = (label, value) => {
      const b = el("button", { class: "chip", type: "button", "aria-pressed": String(state.tech === value), text: label });
      b.addEventListener("click", () => {
        state.tech = value;
        chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
        renderGrid();
      });
      return b;
    };
    chips.append(mk("Todos", null), ...techs.map((t) => mk(t, t)));
  }

  function updateStats() {
    const techs = new Set(state.all.flatMap((p) => p.technologies));
    $("#statProjects").textContent = state.all.length;
    $("#statTechs").textContent = techs.size;
  }

  function retryButton() {
    const b = el("button", { class: "btn btn--primary", type: "button", text: "Reintentar" });
    b.addEventListener("click", loadProjects);
    return b;
  }

  function resolveItsonId() {
    const fromUrl = new URLSearchParams(location.search).get("id");
    return (fromUrl || cfg.itsonId || "").trim();
  }

  const normRepo = (u) => String(u || "").trim().toLowerCase().replace(/\.git$|\/$/g, "");

  /** Repos de GitHub (config.js) que NO están ya en la API; a los que sí están les hereda el ajuste de imagen. */
  function mergeGithubRepos(apiProjects) {
    if (!cfg.incluirRepositoriosGithub) return { list: apiProjects, added: 0 };
    const extras = (cfg.repositoriosGithub || []).map(api.normalizeProject);
    const byRepo = new Map(extras.map((x) => [normRepo(x.repository), x]));
    // Un proyecto ya está en la API si coincide la URL del repo o el título (p. ej. un repo con otra URL)
    const seen = new Set(apiProjects.map((p) => normRepo(p.repository)).filter(Boolean));
    const seenTitles = new Set(apiProjects.map((p) => p.title.trim().toLowerCase()));

    const enriched = apiProjects.map((p) => {
      const m = byRepo.get(normRepo(p.repository));
      return m && m.imageFit === "contain" && p.imageFit !== "contain" ? { ...p, imageFit: m.imageFit, imageBg: m.imageBg } : p;
    });
    const missing = extras.filter((x) => !seen.has(normRepo(x.repository)) && !seenTitles.has(x.title.trim().toLowerCase()));
    return { list: [...enriched, ...missing], added: missing.length };
  }

  function setNotice(text) {
    const old = $("#projectsNotice");
    if (old) old.remove();
    if (text) toolbar.before(el("p", { class: "notice", id: "projectsNotice", role: "status", text }));
  }

  async function loadProjects() {
    const id = resolveItsonId();
    const hasExtras = cfg.incluirRepositoriosGithub && (cfg.repositoriosGithub || []).length > 0;
    setNotice("");

    let apiProjects = [];
    let apiError = null;

    if (!id) {
      apiError = new Error("NO_ID");
    } else {
      renderSkeletons();
      try {
        apiProjects = await api.getPublicProjects(id);
      } catch (err) {
        console.error("[portafolio]", err);
        apiError = err;
      }
    }

    // Sin API disponible y sin repositorios de respaldo: estado de error/configuración
    if (apiError && !hasExtras) {
      if (apiError.message === "NO_ID") {
        showState(
          "Falta configurar tu Itson ID",
          el("p", {}, "Abre ", el("code", { text: "js/config.js" }), " y escribe tu Itson ID en ", el("code", { text: "itsonId" }), ", o prueba con ", el("code", { text: "?id=123456" }), " al final de la URL.")
        );
      } else {
        const msg = {
          INVALID_ID: "El Itson ID debe contener solo dígitos.",
          NOT_FOUND: "No existe ningún estudiante con ese Itson ID en la API.",
          TIMEOUT: "El servidor tardó demasiado en responder. Intenta de nuevo."
        }[apiError.message] || "No se pudieron cargar los proyectos. Revisa tu conexión e intenta de nuevo.";
        showState("Algo salió mal", el("p", { text: msg }), ["INVALID_ID", "NOT_FOUND"].includes(apiError.message) ? null : retryButton());
      }
      return;
    }

    const merged = mergeGithubRepos(apiProjects);
    state.all = merged.list;
    updateStats();

    if (!state.all.length) {
      showState("Aún no hay proyectos públicos", el("p", { text: "Cuando agregue proyectos desde mi BackOffice aparecerán aquí automáticamente." }));
      return;
    }

    if (apiError) {
      setNotice(apiError.message === "NO_ID"
        ? "Mostrando mis repositorios de GitHub. Configura el Itson ID para cargar también los del BackOffice."
        : "No pude cargar los proyectos del BackOffice ahora; mientras tanto, estos son mis repositorios de GitHub.");
    }
    toolbar.hidden = false;
    renderChips();
    renderGrid();
  }

  function initProjectUI() {
    let timer;
    $("#searchInput").addEventListener("input", (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => { state.query = e.target.value; renderGrid(); }, 150);
    });

    // Efecto de luz que sigue al cursor (delegación: sirve para tarjetas nuevas)
    grid.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".project");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-id]");
      if (!btn) return;
      const p = state.all.find((x) => x.id === btn.dataset.id);
      if (p) openModal(p);
    });
  }

  /* ---------------------------------------------------------
     Modal de detalle (<dialog> nativo: Esc, foco y backdrop gratis)
     --------------------------------------------------------- */
  const dialog = $("#projectModal");

  function openModal(p) {
    const media = $("#modalMedia");
    media.replaceChildren(
      ...(p.images.length
        ? p.images.map((src, i) => el("img", { src, alt: `${p.title}, imagen ${i + 1}`, loading: "lazy" }))
        : [el("div", { class: "project__ph", "aria-hidden": "true", text: p.title.charAt(0).toUpperCase() })])
    );
    $("#modalTitle").textContent = p.title;
    $("#modalDesc").textContent = p.description || "Sin descripción.";
    $("#modalTags").replaceChildren(...p.technologies.map((t) => el("li", { class: "tag", text: t })));

    const actions = $("#modalActions");
    actions.replaceChildren();
    if (p.repository) actions.append(el("a", { class: "btn btn--ghost", href: p.repository, target: "_blank", rel: "noopener noreferrer" }, icon("i-github"), "Ver código"));
    if (p.demo) actions.append(el("a", { class: "btn btn--primary", href: p.demo, target: "_blank", rel: "noopener noreferrer" }, "Ver demo", icon("i-external")));

    dialog.showModal();
  }

  function initModal() {
    $("#modalClose").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); }); // clic en el fondo
  }

  /* ---------------------------------------------------------
     Arranque
     --------------------------------------------------------- */
  function init() {
    initTheme();
    initNav();
    renderProfile();
    initTyped();
    initProjectUI();
    initModal();
    if (window.AOS) window.AOS.init({ duration: 700, easing: "ease-out-cubic", once: true, offset: 60, disable: reduceMotion });
    loadProjects();
  }

  // Los scripts llevan `defer`: el DOM ya está listo, pero AOS/Typed pueden tardar un poco más
  if (document.readyState === "complete") init();
  else window.addEventListener("load", init);
})();
