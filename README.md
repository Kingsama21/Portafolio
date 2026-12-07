# Portafolio

Portafolio público (sin login) hecho con HTML, CSS y JavaScript puro. Muestra los proyectos
que agregué en el **BackOffice**, obtenidos del endpoint público:

```
GET https://portfolio-api-three-black.vercel.app/api/v1/publicProjects/:itsonId
```

## Configuración (1 minuto)

1. Abre [`js/config.js`](js/config.js) y escribe tu Itson ID en `itsonId`.
2. Pon tu foto en `assets/img/perfil.jpg` (si no existe, se muestran tus iniciales).
3. Ajusta nombre, bio, habilidades y enlaces en el mismo archivo. Los enlaces vacíos se ocultan.
4. Mis repositorios de GitHub están en `repositoriosGithub` (con sus imágenes en `assets/img/projects/`).
   Se muestran junto a los de la API sin duplicarse; pon `incluirRepositoriosGithub: false` para ver solo la API.

Para probar con otro ID sin editar nada: `index.html?id=123456`.

## Cómo ejecutarlo

Es un sitio estático. Abre `index.html` o sírvelo con cualquier servidor:

```powershell
python -m http.server 8000
```

## Publicar en GitHub Pages

Settings → Pages → *Deploy from a branch* → rama `master`/`main`, carpeta `/ (root)`.

## Estructura

```
index.html        Estructura semántica
css/styles.css    Tokens (tema claro/oscuro), componentes y responsive
js/config.js      Datos personales + Itson ID (lo único que editas)
js/api.js         Llamada a la API, normalización de datos y validación de URLs
js/main.js        Tema, navegación, proyectos (búsqueda + filtros), modal
assets/           Favicon y foto de perfil
```

## Decisiones técnicas

- **Librerías:** [AOS](https://michalsnik.github.io/aos/) (animaciones al hacer scroll) y
  [Typed.js](https://mattboldt.com/typed.js/) (texto animado), cargadas desde CDN con SRI.
  Si fallan o el usuario prefiere menos movimiento, la página sigue funcionando.
- **Seguridad:** el contenido de la API nunca se inserta con `innerHTML`; se construye con DOM y
  `textContent`. Las URLs se validan (solo `http(s)`, rutas relativas o imágenes `data:`).
- **Accesibilidad:** HTML semántico, enlace "saltar al contenido", foco visible, `<dialog>` nativo,
  regiones `aria-live` y soporte de `prefers-reduced-motion`.
- **Estados:** skeletons de carga, error con *Reintentar* (timeout de 15 s), vacío y sin resultados.
- **Tema:** claro/oscuro, respeta la preferencia del sistema y se recuerda en `localStorage`.
