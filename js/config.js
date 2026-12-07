/**
 * Configuración del portafolio.
 * Es el ÚNICO archivo que necesitas editar para personalizar la página.
 */
window.PORTFOLIO_CONFIG = {
  // Tu Itson ID (6 dígitos, el mismo con el que te registraste en el BackOffice).
  // También puede pasarse por la URL para probar: index.html?id=123456
  // (La API guarda los últimos 6 dígitos de tu ID largo 00000252446.)
  itsonId: "252446",

  // Endpoint público (no requiere login)
  apiBase: "https://portfolio-api-three-black.vercel.app/api/v1",

  nombre: "Rafael García",
  iniciales: "RG",
  // Roles que se escriben en el hero (efecto Typed.js)
  roles: ["Desarrollador de Software", "Estudiante de Ingeniería en Software", "Apasionado por las interfaces limpias"],
  resumen:
    "Construyo aplicaciones completas: interfaces limpias, APIs y bases de datos, con JavaScript, Java, Python, C# y Flutter.",
  bio: [
    "Soy estudiante de Ingeniería en Software en el ITSON. Me gusta construir aplicaciones de principio a fin: desde una interfaz cuidada y responsiva hasta la API y la base de datos que la alimentan.",
    "Siempre estoy aprendiendo nuevas tecnologías. Los proyectos de abajo se cargan en vivo desde mi BackOffice, junto con los repositorios de mi GitHub."
  ],

  estudios: { institucion: "ITSON", grado: "Ingeniería en Software", periodo: "2021 – Presente" },

  habilidades: ["JavaScript", "TypeScript", "HTML5", "CSS3", "Java", "Python", "C#", "Dart / Flutter", "React", "Node.js", "Firebase", "SQL Server", "SQLite", "Git / GitHub", "Pruebas unitarias (Jest)", "Diseño responsivo"],

  // Deja vacío ("") el que no quieras mostrar: el botón se oculta solo.
  contacto: {
    github: "https://github.com/Kingsama21",
    linkedin: "https://www.linkedin.com/in/rafael-garcia-6a468844a/",
    email: "rafael.garcia.prado.1303@gmail.com"
  },

  foto: "assets/img/perfil.jpg",

  // Además de los proyectos de la API, mostrar mis repositorios de GitHub que todavía no
  // estén en el BackOffice (se comparan por URL del repositorio, así no se duplican).
  // Ponlo en false para mostrar ÚNICAMENTE lo que devuelve la API.
  incluirRepositoriosGithub: true,

  // imageFit: "contain" muestra logos completos (sin recortar) sobre el color imageBg
  repositoriosGithub: [
      {
          "title": "SkillRank",
          "description": "Aplicación para registrar proyectos académicos, clasificarlos por categoría y generar un ranking automático por calificación, con estadísticas en tiempo real.",
          "technologies": [
              "Flutter",
              "Dart",
              "Firebase"
          ],
          "repository": "https://github.com/Kingsama21/SkillRank",
          "demo": "",
          "images": []
      },
      {
          "title": "Sistema Comanda · Dumplings del Dragón",
          "description": "Sistema de pedidos para un restaurante de dumplings: mesas compartidas en tiempo real entre dispositivos, envío a cocina y servicio a domicilio.",
          "technologies": [
              "React",
              "TypeScript",
              "Vite",
              "Firebase",
              "Tailwind CSS",
              "Electron"
          ],
          "repository": "https://github.com/Kingsama21/SistemaPODumplings",
          "demo": "",
          "images": [
              "assets/img/projects/dumplings.jpeg"
          ],
          "imageFit": "contain",
          "imageBg": "#000000"
      },
      {
          "title": "GameVault",
          "description": "Proyecto final de Aplicaciones Web (ITSON): aplicación en Java con Servlets, JSP y JSTL para administrar una colección de videojuegos sobre SQL Server.",
          "technologies": [
              "Java",
              "Jakarta Servlet",
              "JSP",
              "Maven",
              "SQL Server"
          ],
          "repository": "https://github.com/Kingsama21/ProyectoFinal-GameVault",
          "demo": "",
          "images": []
      },
      {
          "title": "Reserva App",
          "description": "Aplicación para reservar eventos de un local (Haciendita Emyraf), con base de datos local y pruebas.",
          "technologies": [
              "Python",
              "SQLite"
          ],
          "repository": "https://github.com/Kingsama21/ReservaApp",
          "demo": "",
          "images": [
              "assets/img/projects/reservaapp.png"
          ],
          "imageFit": "contain",
          "imageBg": "#ffffff"
      },
      {
          "title": "BackOffice",
          "description": "Gestor de proyectos con autenticación JWT y CRUD completo, conectado a la Portfolio API. Incluye un portafolio público.",
          "technologies": [
              "HTML5",
              "CSS3",
              "JavaScript"
          ],
          "repository": "https://github.com/Kingsama21/BackOffice",
          "demo": "https://kingsama21.github.io/BackOffice/",
          "images": []
      },
      {
          "title": "Supplex",
          "description": "Punto de venta para una tienda de suplementos, hecho solo con Python.",
          "technologies": [
              "Python"
          ],
          "repository": "https://github.com/Kingsama21/Supplex",
          "demo": "",
          "images": []
      },
      {
          "title": "Pruebas Unitarias",
          "description": "Práctica de pruebas unitarias con Jest sobre un módulo de órdenes, productos y servicios.",
          "technologies": [
              "JavaScript",
              "Node.js",
              "Jest"
          ],
          "repository": "https://github.com/Kingsama21/PruebasUnitarias",
          "demo": "",
          "images": []
      },
      {
          "title": "Métodos Numéricos",
          "description": "Asignaciones de Métodos Numéricos en C#: error absoluto y relativo, Gauss-Seidel y métodos de regresión, con pruebas.",
          "technologies": [
              "C#",
              ".NET"
          ],
          "repository": "https://github.com/Kingsama21/MetodosNumericos",
          "demo": "",
          "images": []
      }
  ]
};
