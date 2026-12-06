/* ==========================================================================
   data.js — TODO el contenido editable de la página.
   Es el reflejo de /textos y /assets: cuando Omar actualice esos archivos,
   se sincroniza aquí. El HTML se renderiza desde este objeto (main.js).

   Regla: lo que todavía no existe en /textos va entre [CORCHETES]; main.js
   lo pinta resaltado como placeholder visible.
   Se carga con <script> (global), nunca con fetch: así funciona también
   abriendo index.html con doble clic (file://).
   ========================================================================== */

const SITE_DATA = {
  /* --- textos/hero.txt ---------------------------------------------------- */
  nav: {
    logo: ["assets/logo/logo.png", "assets/logo/logo.svg"], // logo.png: recortado, blanco, 1099x319 (NO logo-original.png)
    shortTitle: "The Penthouse / The Studio",
    tagline: "*Clases 1 a 1* y un *sistema hecho a tu medida*, para cualquier nivel.",
    cta: "Obtener",
  },

  hero: {
    title: "Domina el *inglés* que necesitas con un *sistema construido a medida*",
    subtitle: "Hecho para todos los niveles, diseñado para gente con propósito.",
    youtube: "buMRdeB1cM4",   // video principal en YouTube (no listado, 2026-11-21): no gasta tráfico del hosting
    video: "assets/video-principal/video-principal.mp4?v=2",   // respaldo local; ya no se publica (Cloudflare no acepta >25 MB)
    poster: "assets/video-principal/video-principal-portada.jpg?v=2",
    ctaPrimary: "Obtener",
    ctaSecondary: "Llamada",
  },

  /* --- assets/testimonios -------------------------------------------------- */
  testimonials: [
    // El cilindro se adapta solo a cuántos haya (4 hoy). Pedro falta: cuando
    // llegue, añadir su línea aquí (testimonio-pedro.mp4/.jpg) y nada más.
    { name: "Yajure",   video: "assets/testimonios/testimonio-yajure.mp4",   poster: "assets/testimonios/testimonio-yajure.jpg" },
    { name: "Manuel",   video: "assets/testimonios/testimonio-manuel.mp4",   poster: "assets/testimonios/testimonio-manuel.jpg" },
    { name: "Reinaldo", video: "assets/testimonios/testimonio-reinaldo.mp4", poster: "assets/testimonios/testimonio-reinaldo.jpg" },
    { name: "Yezca Piña", video: "assets/testimonios/testimonio-lachama.mp4",  poster: "assets/testimonios/testimonio-lachama.jpg" },
  ],

  /* --- Reseñas (7) --------------------------------------------------------- */
  /* stars admite medios (4.5). Mezcla 4 / 4.5 / 5 pedida por Omar (2026-11-16). */
  reviews: [
    // Dictadas por Omar (2026-10-25). Texto tal cual, sin corregir: así se ve real.
    { name: "Raúl Rojas",      stars: 5, text: "Primer profesor con el que siento que he aprendido, el mejor." },
    { name: "Manuel Escalona", stars: 4, text: "Antes de empezar clase con Omar no sabía nada de inglés. Después, en semanas, podía hablarlo relajado." },
    { name: "Nicolás",         stars: 5, text: "Muy buen profesor, 10 de 10, full recomendado." },
    { name: "Antonio",         stars: 4.5, text: "Me encanta que todo sea según mi objetivo, excelente método." },
    { name: "Abraham Yajure",  stars: 5, text: "10 de 10, recomendado." },
    { name: "Juan Pablo",      stars: 5, text: "Conseguí mi trabajo gracias a Omar, después de 2 semanas, brutal." },
    { name: "Eric",            stars: 4.5, text: "He estado ya como en 6 cursos de inglés, pero ninguno como Omar, lo mejor." },
  ],

  /* --- Oferta / value stack ------------------------------------------------ */
  /* Títulos y subtítulos de sección (h2.section-title + p.section-sub) */
  sections: {
    testimonials: { title: "Lo que la gente dice", sub: "Resultados de nuestros alumnos" },
    reviews: { title: "Opinión de nuestra gente", sub: "Prueba de alumnos" },
    pricing: { value: "$2,497", suffix: "en valor por tan solo" }, // encima de las tarjetas de precios
  },

  offer: {
    heading: "Lo que obtienes",
    value: "$2,497",          // textos/precios-y-links.txt → VALOR TOTAL ANCLADO
    valueSuffix: "en valor",
    years: "7",               // confirmado por Omar (boceto-2); hero.txt aún vacío
    yearsLine: "años de experiencia de Omar, resumidos en un sistema",
  },

  /* --- assets/cursos ------------------------------------------------------
     img  = portada (frente de la carta), back = reverso (imagen diseñada por Omar
     en After Effects; frente y reverso miden 1920x1080).
     backAlt = el texto que trae la imagen del reverso, para lectores de pantalla
     (transcrito de cada imagen; si Omar cambia una imagen, actualizar su alt).
     Subir ?v=N de una ruta cuando Omar reemplace esa imagen con el mismo nombre. */
  courses: [
    {
      name: "Bases del Inglés",
      img: "assets/cursos/bases.jpg?v=2", back: "assets/cursos/bases-reverso.jpg",
      backAlt: "Base sólida de inglés para pasar de cero a tus primeras conversaciones. Paso a paso, desde cero absoluto. El vocabulario esencial del inglés. Arma y entiende tus propias oraciones.",
    },
    {
      name: "Estructuras en Inglés",
      img: "assets/cursos/estructuras.jpg?v=2", back: "assets/cursos/estructuras-reverso.jpg",
      backAlt: "Cómo formar y mantener una conversación usando estructuras. Las estructuras que más se usan al hablar. Responde sin traducir en tu cabeza. Conversaciones fluidas, no frases sueltas.",
    },
    {
      name: "Preparación DET",
      img: "assets/cursos/det.jpg?v=3", back: "assets/cursos/det-reverso.jpg?v=3",
      backAlt: "Todo lo que debes saber para hacer el examen DET de forma eficiente (The Studio no está afiliado a Duolingo). Cómo funciona el examen de principio a fin. Explicación a fondo de cada sección. Tips y herramientas para cada ejercicio.",
    },
    {
      name: "Inglés para Viajes",
      img: "assets/cursos/viajes.jpg?v=2", back: "assets/cursos/viajes-reverso.jpg",
      backAlt: "Resuelve situaciones reales al viajar. Vocabulario clave para viajar. Práctica con escenarios reales: aeropuerto, hotel, restaurante. Costumbres y cultura para moverte con confianza.",
    },
    {
      name: "Herramientas en Inglés",
      img: "assets/cursos/ia.jpg?v=2", back: "assets/cursos/ia-reverso.jpg",
      backAlt: "Las formas y hábitos más eficientes para aprender un idioma. Las mejores apps y sitios, y cómo usarlos bien. Hábitos y formas de estudio más eficientes. YouTube y Discord como herramientas de práctica.",
    },
    {
      name: "Inglés para Negocios",
      img: "assets/cursos/negocios.jpg?v=2", back: "assets/cursos/negocios-reverso.jpg",
      backAlt: "Resuelve situaciones reales al cerrar un negocio. Vocabulario clave para negocios. Práctica con escenarios reales: reuniones, llamadas, negociaciones. Cultura y estructuras para negociar con extranjeros.",
    },
    /* Comunidad 24/7 quitada de la caja por ahora (2026-11-15, decisión de Omar).
       Para volver a ponerla: { name: "Comunidad 24/7", bonus: true,
       img: "assets/cursos/comunidad.jpg?v=2", back: "assets/cursos/comunidad-reverso.jpg",
       backAlt: "Comunidad activa las 24 horas del día. Llamadas semanales con Omar. Chat con otros estudiantes. Networking gratis." } */
    {
      name: "The Studio App",
      img: "assets/cursos/studio-app.jpg?v=2", back: "assets/cursos/studio-app-reverso.jpg",
      backAlt: "Repasa cada clase de tus cursos con ejercicios hechos para esa clase. Un ejercicio distinto para cada clase. Crea tus propias tarjetas y repásalas jugando. Simulador del examen DET y todas sus secciones con tu puntaje estimado.",
    },
    {
      name: "Wordlab Games App", bonus: true,
      img: "assets/cursos/wordlab.jpg?v=2", back: "assets/cursos/wordlab-reverso.jpg",
      backAlt: "Acceso completo a Wordlab Games. 14+ juegos para aprender inglés. 20+ historias reales narradas en inglés. Entrevistas simuladas para practicar.",
    },
  ],

  /* Caja Penthouse: copia de la caja de cursos, debajo de ella. Estas
     portadas giran solo si traen `back` (como los cursos): Clases 1 a 1 todavía
     no tiene reverso; cuando llegue clases-reverso.png, añadir aquí `back` y
     `backAlt` y nada más. La primera va sola y grande; las demás, de dos en dos. */
  penthouseLabel: { label: "The Penthouse", sub: "Solo 8 cupos al mes" },
  penthouseItems: [
    {
      name: "Clases 1 a 1", img: "assets/cursos/clases.jpg", back: "assets/cursos/clases-reverso.jpg",
      backAlt: "Solo tú y Omar, con un plan hecho para tu meta. 16 clases al mes: 4 por semana, de 50 minutos. Cada clase es un paso hacia tu objetivo. Ajustadas a tu nivel y a lo que necesitas.",
    },
    {
      name: "App personalizada", img: "assets/cursos/app.jpg", back: "assets/cursos/app-reverso.jpg",
      backAlt: "Tu app se arma con tus clases y se actualiza cada semana. Corrige tus errores reales, clase a clase. Entrevistas semanales con la voz clonada de Omar. Flashcards de tu meta, tus clases y tus palabras.",
    },
    {
      name: "Chat de WhatsApp", img: "assets/cursos/whatsapp.jpg", back: "assets/cursos/whatsapp-reverso.jpg",
      backAlt: "Omar activo también fuera de clase. Resuelve dudas sin esperar la próxima clase. Contacto con Omar cuando lo necesitas. Aclara temas de clases pasadas.",
    },
  ],

  /* --- textos/precios-y-links.txt ----------------------------------------- */
  pricing: {
    /* Números, no textos: main.js arma "3/8", "¡Solo 5 plazas disponibles!",
       "$2,200 ahorrados" (anchor - price) y da formato $ con separador. */
    penthouse: {
      name: "The Penthouse",
      students: 3,     // alumnos actuales → cápsula "3/8" y plazas libres
      capacity: 8,     // cupo total (textos/precios-y-links.txt: "Cupos: 3/8")
      anchor: 2497,    // precio tachado = VALOR TOTAL ANCLADO
      price: 297,
      period: "/mes",
      features: [
        "Clases 1 a 1",
        "App personalizada",
        "Chat de WhatsApp",
        "Los 6 cursos",
        "Comunidad",
        "Wordlab Games",
        "The Studio incluido",
      ],
      cta: "Aplicar a The Penthouse",
      link: "https://tally.so/r/Ekj79N", // Formulario de aplicación (Tally): siempre, haya cupo o no
      tallyId: "Ekj79N",                  // se abre como ventana dentro de la página (si Tally no carga, abre el link)
    },
    studio: {
      name: "The Studio",
      tagline: "7+ años de experiencia de Omar, resumidos en un sistema", // antes "Paga una vez, tuyo para siempre" (quitada 2026-11-15)
      price: 36,                  // mensual (2026-11-15, decisión de Omar)
      note: "/mes",
      features: [
        "Bases del Inglés",
        "Estructuras en Inglés",
        "Preparación DET",
        "Inglés para Negocios",
        "Inglés para Viajes",
        "Herramientas en Inglés",
      ],
      bonus: ["Comunidad", "Wordlab Games"],
      cta: "Obtener The Studio",
      link: "https://www.skool.com/the-studio-6249/about",   // Skool: página About con precio y botón JOIN (2026-11-19)
      // Botón de WhatsApp debajo de "Obtener" (2026-11-20): abre un chat con Omar con el mensaje ya escrito
      whatsapp: {
        label: "Contactar a Omar",
        phone: "12523140331",   // +1 252 314 0331, solo dígitos
        message: "Hola Omar, vengo de tu página y quiero información sobre The Studio.",
      },
    },
  },

  links: {
    call: "#llamada", // BOTÓN "LLAMADA" (Calendly / WhatsApp): [vacío]
  },

  footer: {
    owner: "Omar Benvenuto",
    year: "2026",
    socials: [
      { label: "Instagram @omarbenvenuto_", href: "https://www.instagram.com/omarbenvenuto_/" },
    ],
  },
};
