/**
 * Capa de acceso a la API y utilidades de seguridad.
 * Expone: window.PortfolioAPI = { getPublicProjects, normalizeProject, safeUrl }
 */
(function () {
  "use strict";

  const cfg = window.PORTFOLIO_CONFIG || {};
  const TIMEOUT_MS = 15000;

  /** Solo http(s) o rutas relativas; imágenes data: opcionales. Bloquea javascript:, etc. */
  function safeUrl(url, opts) {
    const u = String(url == null ? "" : url).trim();
    if (!u) return "";
    if (opts && opts.allowDataImage && /^data:image\/(png|jpe?g|gif|webp|avif);base64,/i.test(u)) return u;
    if (/^https?:\/\//i.test(u)) return u;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith("//")) return u;
    return "";
  }

  /** Acepta variantes en inglés/español y devuelve siempre la misma forma. */
  function normalizeProject(p, index) {
    const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
    const images = arr(p.images || p.imagenes || p.image || p.imagen)
      .map((src) => safeUrl(src, { allowDataImage: true }))
      .filter(Boolean);
    return {
      id: String(p._id || p.id || "p" + index),
      title: String(p.title || p.titulo || "Sin título").trim(),
      description: String(p.description || p.descripcion || "").trim(),
      technologies: arr(p.technologies || p.tecnologias)
        .map((t) => String(t).trim())
        .filter(Boolean),
      repository: safeUrl(p.repository || p.repositorio || p.repo),
      demo: safeUrl(p.demo || p.demoUrl || p.url),
      images,
      // Solo para logos: mostrar la imagen completa sobre un color de fondo
      imageFit: p.imageFit === "contain" ? "contain" : "cover",
      imageBg: /^#[0-9a-f]{3,8}$/i.test(p.imageBg || "") ? p.imageBg : ""
    };
  }

  /**
   * GET /publicProjects/:itsonId  (público, sin token)
   * @returns {Promise<Array>} proyectos normalizados
   */
  async function getPublicProjects(itsonId) {
    let id = String(itsonId || "").trim();
    if (!/^\d{1,11}$/.test(id)) throw new Error("INVALID_ID");
    // El BackOffice registra solo los ÚLTIMOS 6 dígitos del Itson ID; la API busca por ese valor.
    if (id.length > 6) id = id.slice(-6);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(`${cfg.apiBase}/publicProjects/${encodeURIComponent(id)}`, {
        headers: { Accept: "application/json" },
        signal: controller.signal
      });
      const text = await res.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch (_) { /* respuesta no JSON */ }

      if (res.status === 404) throw new Error("NOT_FOUND");
      if (!res.ok) {
        const msg = (data && data.message) || `Error ${res.status}`;
        throw new Error(msg);
      }
      const list = Array.isArray(data) ? data : (data && (data.projects || data.data)) || [];
      return list.map(normalizeProject);
    } catch (err) {
      if (err.name === "AbortError") throw new Error("TIMEOUT");
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  window.PortfolioAPI = { getPublicProjects, normalizeProject, safeUrl };
})();
