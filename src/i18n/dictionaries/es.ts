import type { Dictionary } from "./en";
import guide from "./guide.es";

const es: Dictionary = {
  guide,
  meta: {
    title: "ROLTEK — Ingeniería de software por Fran Roldán",
    description:
      "ROLTEK es la marca de ingeniería de software de Fran Roldán: aplicaciones web, apps nativas y una guía gratuita para aprender desarrollo iOS con Swift y SwiftUI.",
  },
  a11y: {
    skipToContent: "Saltar al contenido",
    mainNav: "Navegación principal",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    language: "Idioma",
    home: "ROLTEK, inicio",
    externalLink: "se abre en una pestaña nueva",
  },
  nav: {
    home: "Inicio",
    guide: "Guía iOS",
    projects: "Proyectos",
    about: "Sobre mí",
    blog: "Blog",
    contact: "Contacto",
  },
  common: {
    viewProject: "Más información",
    readMore: "Leer artículo",
    year: "Año",
    status: "Estado",
    stack: "Stack",
    category: "Categoría",
    sourceCode: "Código fuente",
    openApp: "Abrir la guía",
    liveSite: "En vivo",
    copyEmail: "Copiar email",
    copied: "Copiado",
    minRead: "min de lectura",
    published: "Publicado",
    updated: "Actualizado",
  },
  status: {
    "in-development": "En desarrollo",
    beta: "Beta",
    live: "Publicado",
    archived: "Archivado",
  },
  categories: {
    all: "Todos",
    web: "Web",
    mobile: "Móvil",
    backend: "Backend",
    "open-source": "Open Source",
  },
  postCategories: {
    swiftui: "SwiftUI",
    kotlin: "Kotlin",
    react: "React",
    architecture: "Arquitectura",
    engineering: "Ingeniería",
  },
  hero: {
    titleLine1: "Construyo software.",
    titleLine2: "Diseño experiencias.",
    text: "Soy desarrollador full-stack. Trabajo con React, TypeScript, Java y Spring Boot, y me estoy especializando en apps nativas para iOS.",
    primaryCta: "Ver mis proyectos",
    phoneLabel: "Portfolio en la pantalla de inicio de un iPhone",
  },
  course: {
    text: "Swift, SwiftUI, arquitectura y diseño de sistemas, explicados a fondo para quien ya programa en web o backend. Con ejercicios resueltos, simuladores y modo lectura para el móvil.",
    start: "Empezar por el módulo 1",
    explore: "Ver la guía completa",
    facts: "{n} conceptos. Gratis y sin registro.",
    inside: "Se aprende haciendo.",
    codeLabel: "Código SwiftUI que calcula el total",
    tiles: {
      code: {
        title: "Entiende cada línea.",
        text: "El total no se guarda: sale del estado, y por eso siempre cuadra. Cada concepto te cuenta de dónde viene y por qué funciona.",
      },
      reading: {
        title: "Modo lectura.",
        text: "Un concepto cada vez, con el tamaño y el fondo que prefieras. Pensado para el móvil.",
      },
      simulators: {
        title: "{n} simuladores.",
        text: "Toca, rompe y arregla para ver qué pasa por dentro: memoria, estado, sincronización.",
      },
      exercises: {
        title: "Ejercicios resueltos.",
        text: "Cada concepto termina con un ejercicio, su solución explicada y una pregunta.",
      },
      progress: {
        title: "A tu ritmo.",
        text: "Tu progreso se guarda en tu navegador. Sin cuenta y sin enviar nada.",
      },
    },
    path: "Cuatro fases, del primer tipo al nivel senior.",
    phases: [
      "Swift y SwiftUI desde cero, mientras construyes una app.",
      "UIKit, datos locales, integración continua y publicación en la App Store.",
      "Rendimiento, falta de conexión y código que escribieron otras personas.",
      "Diseño de sistemas, decisiones técnicas y mentoría.",
    ],
    demo: {
      label: "Demostración de la app de gastos",
      title: "Mis gastos",
      total: "Total de hoy",
      items: ["Café", "Bocadillo", "Metro"],
      less: "Quitar: {name}",
      more: "Añadir: {name}",
    },
  },
  featured: {
    title: "Proyectos destacados.",
  },
  person: {
    title: "Donde más valor aporto.",
    text: "Me gusta tener la visión completa: del modelo de datos al último detalle de la interfaz.",
    items: [
      {
        title: "Ingeniería de software",
        description:
          "Código limpio, tipado y probado. Decisiones documentadas para que el sistema pueda crecer sin miedo.",
      },
      {
        title: "Aplicaciones web",
        description:
          "Interfaces rápidas y accesibles con React y Next.js, diseñadas en torno a flujos de usuario reales.",
      },
      {
        title: "Apps nativas",
        description:
          "Apps nativas para plataformas Apple y Android, respetando las convenciones de cada ecosistema.",
      },
      {
        title: "Arquitectura y APIs",
        description:
          "Backends y APIs con límites claros, contratos predecibles y margen para escalar.",
      },
    ],
  },
  contactCta: {
    titleLine1: "¿Tienes algo en mente?",
    titleLine2: "Construyámoslo.",
    text: "Cuéntame tu idea, producto o reto técnico. Suelo responder en pocos días.",
    emailCta: "Escribir un email",
  },
  footer: {
    navigation: "Navegación",
    rights: "Todos los derechos reservados.",
    privacy: "Privacidad",
    legal: "Aviso legal",
    rss: "RSS",
  },
  about: {
    metaTitle: "Sobre Fran Roldán, desarrollador full-stack",
    metaDescription:
      "Fran Roldán, desarrollador de software full-stack detrás de ROLTEK. React, TypeScript, Java, Spring Boot y desarrollo móvil nativo.",
    eyebrow: "Sobre mí",
    title: "Ingeniero de oficio. Constructor por naturaleza.",
    intro: [
      "Soy Fran Roldán, desarrollador de software y la persona detrás de ROLTEK.",
      "Trabajo como desarrollador full-stack: construyo interfaces con React y TypeScript, y backends y APIs con Java y Spring Boot. Disfruto teniendo la visión completa, desde el modelo de datos hasta el último detalle de interacción.",
      "Me estoy especializando progresivamente en desarrollo móvil nativo para iOS y Android, porque creo que las mejores experiencias nacen de respetar cada plataforma.",
    ],
    roltekTitle: "Por qué ROLTEK",
    roltekText:
      "ROLTEK es mi marca personal de ingeniería y el paraguas de los productos que construyo. Un nombre que deja que el trabajo hable primero, y el hogar de la guía de iOS y de futuras apps como StepOrbit.",
    philosophyTitle: "Cómo trabajo",
    philosophy: [
      {
        title: "Entender antes de construir",
        text: "Primero el problema, después la solución. Un modelo claro del dominio ahorra semanas de código.",
      },
      {
        title: "Tipado, probado, revisado",
        text: "Los tipos estrictos y los tests con sentido hacen que cambiar sea barato y refactorizar, seguro.",
      },
      {
        title: "Pasos pequeños, feedback real",
        text: "Entregar de forma incremental, medir y ajustar. El uso real gana a las suposiciones.",
      },
    ],
    stackTitle: "Stack",
    stack: [
      { group: "Frontend", items: ["React", "TypeScript", "Next.js", "Tailwind CSS"] },
      { group: "Backend", items: ["Java", "Spring Boot", "APIs REST"] },
      { group: "Móvil", items: ["Swift", "SwiftUI", "Kotlin"] },
    ],
    card: {
      roleValue: "Desarrollador de software full-stack",
    },
  },
  projects: {
    metaTitle: "Proyectos de software",
    metaDescription:
      "Proyectos y productos diseñados y desarrollados por Fran Roldán bajo ROLTEK.",
    eyebrow: "Proyectos",
    title: "Proyectos.",
    intro:
      "Una guía para aprender iOS y apps nativas, hechas de principio a fin.",
  },
  project: {
    challenges: "Retos",
    solutions: "Enfoque",
    outcomes: "Resultados",
    gallery: "Galería",
    inProgressNote:
      "Este proyecto está en desarrollo activo. Este caso de estudio crecerá a medida que evolucione.",
    next: "Siguiente proyecto",
    privacyLink: "Política de privacidad de la app",
  },
  blog: {
    metaTitle: "Blog",
    metaDescription:
      "Artículos técnicos sobre SwiftUI, Kotlin, React, arquitectura e ingeniería de software.",
    eyebrow: "Blog",
    title: "Notas desde el banco de trabajo.",
    intro:
      "Escritura técnica sobre SwiftUI, Kotlin, React, arquitectura y el oficio del software.",
    emptyTitle: "Los primeros artículos se están escribiendo.",
    emptyText:
      "Suscríbete al feed RSS para enterarte cuando se publiquen.",
    toc: "En esta página",
    draft: "Borrador · solo visible en desarrollo",
  },
  contact: {
    metaTitle: "Contacto",
    metaDescription:
      "Escribe a Fran Roldán (ROLTEK) para hablar de aplicaciones web, apps móviles nativas o un reto de ingeniería de software.",
    eyebrow: "Contacto",
    title: "Hablemos.",
    intro:
      "Tanto si tienes una idea de producto, un reto técnico o simplemente quieres saludar, el email es la mejor forma de contactar conmigo.",
    emailLabel: "Email",
    githubLabel: "GitHub",
    githubText: "Código, experimentos y trabajo open source.",
  },
  privacy: {
    metaTitle: "Política de privacidad",
    metaDescription: "Cómo trata roltek.es tus datos personales y qué cookies usa.",
    eyebrow: "Legal",
    title: "Política de privacidad",
    updated: "Última actualización",
    sections: [
      {
        title: "Responsable del tratamiento",
        body: [
          "{name} (NIF {taxId}), con domicilio en {address}, es el responsable de los datos personales que se traten a través de {domain}, el sitio web que publico bajo el nombre ROLTEK. Puedes contactar conmigo en {email}.",
        ],
      },
      {
        title: "Qué datos trato",
        body: [
          "Este sitio no tiene cuentas de usuario, formularios, analítica ni rastreadores publicitarios.",
          "Solo trato los datos que tú me envías por correo electrónico (tu dirección, tu nombre si lo indicas y el contenido del mensaje) y los datos técnicos que cualquier servidor web registra al servir las páginas, como la dirección IP, el navegador y la fecha de la visita.",
          "Escribirme es voluntario. Si no me facilitas un email, simplemente no podré responderte.",
        ],
      },
      {
        title: "Finalidad y base jurídica",
        body: [
          "Uso los datos de tus mensajes únicamente para responderte y mantener la conversación que inicies. La base jurídica es mi interés legítimo en atender las consultas que recibo y, si me escribes para proponer un proyecto, la aplicación de medidas precontractuales a petición tuya (art. 6.1.f y 6.1.b del RGPD).",
          "Los registros técnicos del servidor se tratan por el interés legítimo en servir el sitio de forma segura y prevenir abusos (art. 6.1.f del RGPD).",
          "No tomo decisiones automatizadas ni elaboro perfiles.",
        ],
      },
      {
        title: "Cuánto tiempo conservo los datos",
        body: [
          "Conservo los correos el tiempo necesario para atender tu consulta y, como máximo, dos años desde el último contacto, salvo que me pidas antes su supresión o que deban conservarse para cumplir una obligación legal.",
          "Los registros técnicos los conserva el proveedor de alojamiento durante periodos breves, según su propia política.",
        ],
      },
      {
        title: "Destinatarios",
        body: [
          "No cedo tus datos a terceros salvo obligación legal. Para funcionar, el sitio se apoya en proveedores que actúan como encargados del tratamiento: Vercel Inc. (alojamiento web) y Cloudflare, Inc. (recepción y reenvío del correo de {domain}), además del proveedor del buzón en el que leo ese correo.",
        ],
      },
      {
        title: "Transferencias internacionales",
        body: [
          "Vercel y Cloudflare son empresas de Estados Unidos, por lo que algunos datos pueden tratarse fuera del Espacio Económico Europeo. Ambas están adheridas al Marco de Privacidad de Datos UE-EE. UU. (Data Privacy Framework), que la Comisión Europea reconoce como garantía de un nivel de protección adecuado.",
        ],
      },
      {
        title: "Cookies",
        body: [
          "{domain} no usa cookies de analítica, de publicidad ni de terceros. Por eso no verás un aviso de cookies.",
          "Solo existe una cookie propia y técnica, NEXT_LOCALE, que se guarda cuando cambias el idioma manualmente para recordar tu elección. Dura un año, no contiene datos personales y no se usa para rastrearte. Al ser necesaria para una función que tú solicitas, no requiere consentimiento (art. 22.2 de la LSSI). Puedes borrarla cuando quieras desde la configuración de tu navegador.",
          "La guía de iOS guarda tu progreso y tus ajustes de lectura en el almacenamiento local del navegador (localStorage) para que puedas seguir donde lo dejaste. Esa información se queda en tu dispositivo, nunca se envía a {domain} y puedes borrarla desde la configuración de tu navegador.",
        ],
      },
      {
        title: "Tus derechos",
        body: [
          "Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad escribiendo a {email}. Te responderé en el plazo máximo de un mes.",
          "Si consideras que no he tratado tus datos correctamente, puedes presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).",
        ],
      },
      {
        title: "Cambios en esta política",
        body: [
          "Si esta política cambia, actualizaré la fecha que aparece al principio de la página.",
        ],
      },
    ],
  },
  steporbitPrivacy: {
    metaTitle: "Política de privacidad de StepOrbit",
    metaDescription:
      "Cómo trata tus datos StepOrbit, la app de pasos para Apple Watch de ROLTEK: lee tus pasos de Salud y nada sale de tu reloj.",
    eyebrow: "StepOrbit · Legal",
    title: "Política de privacidad de StepOrbit",
    updated: "Última actualización",
    sections: [
      {
        title: "Responsable",
        body: [
          "{name} (NIF {taxId}), con domicilio en {address}, desarrolla y publica StepOrbit bajo la marca ROLTEK. Esta política explica cómo trata tus datos la app StepOrbit para Apple Watch, incluida su complicación para la esfera. Para cualquier duda, escríbeme a {email}.",
        ],
      },
      {
        title: "En resumen",
        body: [
          "StepOrbit no recopila tus datos ni los envía a ningún servidor. No tiene cuentas de usuario, servidores propios, analítica, publicidad ni SDK de terceros. Todo lo que hace la app ocurre en tu Apple Watch.",
        ],
      },
      {
        title: "Datos de salud (HealthKit)",
        body: [
          "Con tu permiso, StepOrbit lee de la app Salud (HealthKit) el número de pasos de hoy. Es el único dato de salud al que accede, y solo lo lee: nunca escribe ni modifica datos en Salud.",
          "Los pasos se usan exclusivamente para mostrarte tu recuento diario, tu progreso hacia el objetivo y la complicación de la esfera. No se usan con fines publicitarios ni de marketing, no se venden y no se comparten con nadie, tampoco con servicios en la nube.",
        ],
      },
      {
        title: "Datos que la app guarda en el reloj",
        body: [
          "Para funcionar, StepOrbit guarda en el almacenamiento local del Apple Watch, compartido solo entre la app y su complicación, el objetivo diario que configures, el último recuento de pasos y la hora en que se obtuvo. Este último sirve para que la complicación muestre un valor aunque Salud no esté disponible un momento, por ejemplo con el reloj bloqueado.",
          "La app no envía estos datos a ningún sitio. Se eliminan al desinstalarla.",
        ],
      },
      {
        title: "A qué datos tengo acceso",
        body: [
          "A ninguno. Como todo ocurre en tu reloj, no puedo ver tus pasos, tu objetivo ni ningún otro dato que use la app.",
        ],
      },
      {
        title: "Diagnósticos de Apple",
        body: [
          "Si en tu iPhone has aceptado compartir datos de análisis con los desarrolladores, Apple puede facilitarme informes de fallos y estadísticas de uso agregadas y anónimas a través de App Store Connect. Los recopila y gestiona Apple según su propia política de privacidad, y solo los uso para corregir errores y mejorar la app.",
          "Puedes desactivarlo en el iPhone, en Ajustes > Privacidad y seguridad > Análisis y mejoras.",
        ],
      },
      {
        title: "Cómo controlar tus datos",
        body: [
          "Dar acceso a Salud es opcional. Puedes concederlo o retirarlo cuando quieras en el iPhone, en Ajustes > Privacidad y seguridad > Salud > StepOrbit. Sin ese permiso, la app no puede mostrar tus pasos.",
          "Para borrar todos los datos de StepOrbit, desinstala la app del Apple Watch.",
        ],
      },
      {
        title: "Tus derechos",
        body: [
          "Como no trato tus datos en ningún servidor, no guardo información tuya que pueda consultar, rectificar o borrar: todo está bajo tu control en el reloj. Si me escribes a {email}, ese correo se trata según la política de privacidad general de {domain}.",
          "Si consideras que tus datos no se han tratado correctamente, puedes presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).",
        ],
      },
      {
        title: "Cambios en esta política",
        body: [
          "Si StepOrbit empieza a tratar otros datos, actualizaré esta política antes de publicar esa versión y cambiaré la fecha que aparece al principio de la página.",
        ],
      },
    ],
  },
  mindcrownPrivacy: {
    metaTitle: "Política de privacidad de Mindcrown",
    metaDescription:
      "Cómo trata tus datos Mindcrown, la app de puzzles de lógica de ROLTEK: sin cuentas, sin servidores propios y sin publicidad.",
    eyebrow: "Mindcrown · Legal",
    title: "Política de privacidad de Mindcrown",
    updated: "Última actualización",
    sections: [
      {
        title: "Responsable",
        body: [
          "{name} (NIF {taxId}), con domicilio en {address}, desarrolla y publica Mindcrown bajo la marca ROLTEK. Esta política explica cómo trata tus datos la app Mindcrown para iPhone. Para cualquier duda, escríbeme a {email}.",
        ],
      },
      {
        title: "En resumen",
        body: [
          "Mindcrown no tiene cuentas de usuario, servidores propios, analítica, publicidad ni SDK de terceros. Tus partidas se guardan en tu iPhone. Las clasificaciones, los logros y las partidas con amigos funcionan a través de Game Center, el servicio de Apple.",
        ],
      },
      {
        title: "Datos que la app guarda en tu iPhone",
        body: [
          "Para mostrarte tu progreso, Mindcrown guarda en el almacenamiento local del iPhone el historial de tus partidas (juego, nivel, tiempo, pistas usadas y fecha), tus récords, la fecha de tu último duelo gratuito y, durante un duelo de Picas y Fijas, el número secreto que has elegido.",
          "Estos datos no salen de tu iPhone y se eliminan al desinstalar la app.",
        ],
      },
      {
        title: "Game Center",
        body: [
          "Si inicias sesión en Game Center, la app envía a Apple tus puntuaciones y logros para mostrarlos en las clasificaciones, junto con tu alias de Game Center. Game Center lo gestiona Apple según su propia política de privacidad, y puedes dejar de usarlo en Ajustes > Game Center.",
          "En las partidas con amigos, Game Center transmite entre los dispositivos de los jugadores los datos de la partida: en Tempo, los tiempos de cada ronda; en Picas y Fijas, los números que probáis y las respuestas. Tu número secreto de Picas y Fijas no se envía hasta que termina el duelo; mientras tanto solo se comparte una huella cifrada que permite comprobar al final que nadie lo ha cambiado.",
        ],
      },
      {
        title: "Compras dentro de la app",
        body: [
          "La compra de los duelos ilimitados la gestiona Apple a través del App Store. Yo no recibo tus datos de pago; la app solo comprueba con Apple si la compra está activa en tu cuenta.",
        ],
      },
      {
        title: "A qué datos tengo acceso",
        body: [
          "A ninguno de forma individual. No puedo ver tus partidas, tus números secretos ni tus datos de Game Center. App Store Connect solo me muestra cifras agregadas de ventas y descargas.",
        ],
      },
      {
        title: "Diagnósticos de Apple",
        body: [
          "Si has aceptado compartir datos de análisis con los desarrolladores, Apple puede facilitarme informes de fallos y estadísticas de uso agregadas y anónimas a través de App Store Connect. Los recopila y gestiona Apple según su propia política de privacidad, y solo los uso para corregir errores y mejorar la app.",
          "Puedes desactivarlo en Ajustes > Privacidad y seguridad > Análisis y mejoras.",
        ],
      },
      {
        title: "Menores",
        body: [
          "Mindcrown es apta para todas las edades y no recoge datos personales. Las funciones sociales dependen de Game Center, que incluye controles parentales en Ajustes > Tiempo de uso > Restricciones de contenido y privacidad.",
        ],
      },
      {
        title: "Tus derechos",
        body: [
          "Como no trato tus datos en ningún servidor, no guardo información tuya que pueda consultar, rectificar o borrar: lo que guarda la app está en tu iPhone y lo de Game Center en tu cuenta de Apple. Si me escribes a {email}, ese correo se trata según la política de privacidad general de {domain}.",
          "Si consideras que tus datos no se han tratado correctamente, puedes presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).",
        ],
      },
      {
        title: "Cambios en esta política",
        body: [
          "Si Mindcrown empieza a tratar otros datos, actualizaré esta política antes de publicar esa versión y cambiaré la fecha que aparece al principio de la página.",
        ],
      },
    ],
  },
  mindcrownSupport: {
    metaTitle: "Soporte de Mindcrown",
    metaDescription:
      "Ayuda y contacto para Mindcrown, la app de puzzles de lógica de ROLTEK: duelos con amigos, compras, Game Center y preguntas frecuentes.",
    eyebrow: "Mindcrown · Soporte",
    title: "Ayuda con Mindcrown",
    updated: "Última actualización",
    sections: [
      {
        title: "Contacto",
        body: [
          "Si algo no funciona o tienes una sugerencia, escríbeme a {email} indicando el modelo de iPhone, la versión de iOS y, si puedes, una captura de pantalla. Respondo normalmente en uno o dos días laborables.",
        ],
      },
      {
        title: "Juegos",
        body: [
          "Mindcrown incluye Coronas, Binario, Sudoku y Trazo, con un reto diario igual para todos y un modo automático que adapta la dificultad a tu nivel. Además tiene dos desafíos: Tempo, en el que paras un cronómetro oculto en el momento exacto, y Picas y Fijas, en el que adivinas un número secreto. Cada juego explica sus reglas en el botón de ayuda de su pantalla.",
        ],
      },
      {
        title: "Duelos con amigos",
        body: [
          "Los duelos usan Game Center, así que tú y tus amigos tenéis que haber iniciado sesión en Ajustes > Game Center. Tempo se juega en vivo, de 2 a 4 jugadores. Picas y Fijas se juega por turnos: cada uno elige un número secreto y recibiréis un aviso cuando os toque.",
          "Crear un duelo es gratis una vez al día; con la compra de duelos ilimitados puedes crear todos los que quieras. Unirte a un duelo al que te invitan y pedir la revancha siempre es gratis.",
        ],
      },
      {
        title: "Mi número secreto no aparece",
        body: [
          "En Picas y Fijas, tu número secreto se guarda solo en el iPhone donde lo elegiste, para que tu rival no pueda verlo. Si abres el duelo en otro dispositivo o reinstalas la app, no se podrá responder a tu rival; en ese caso puedes abandonar el duelo y empezar otro.",
        ],
      },
      {
        title: "Restaurar la compra",
        body: [
          "Si has comprado los duelos ilimitados y no aparecen, o has cambiado de iPhone, abre la pantalla de compra desde «Jugar con amigos» y pulsa «Restaurar compras» con la misma cuenta de Apple. La compra se puede compartir con En familia.",
          "Los reembolsos los gestiona Apple en reportaproblem.apple.com.",
        ],
      },
      {
        title: "Ranking y logros",
        body: [
          "Las clasificaciones y los logros necesitan Game Center. Si juegas sin conexión, la app guarda tu progreso y envía los logros conseguidos la próxima vez que se conecte.",
        ],
      },
      {
        title: "Idiomas",
        body: [
          "La app está en español e inglés y usa el idioma de tu iPhone. Puedes cambiarlo solo para Mindcrown en Ajustes > Apps > Mindcrown > Idioma.",
        ],
      },
      {
        title: "Privacidad",
        body: [
          "Mindcrown no tiene cuentas, publicidad ni analítica propia. Puedes leer los detalles en la política de privacidad de la app, enlazada desde su ficha en {domain}.",
        ],
      },
    ],
  },
  legal: {
    metaTitle: "Aviso legal",
    metaDescription: "Titular, condiciones de uso y propiedad intelectual de roltek.es.",
    eyebrow: "Legal",
    title: "Aviso legal",
    updated: "Última actualización",
    owner: {
      name: "Titular",
      taxId: "NIF",
      address: "Domicilio",
      email: "Email",
    },
    sections: [
      {
        title: "Titular del sitio web",
        body: [
          "En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), se informa de que {domain} es el sitio web personal de {name}, cuyos datos identificativos aparecen arriba.",
          "ROLTEK es el nombre con el que publico mi trabajo; no es una sociedad ni una marca registrada. El sitio no vende productos ni presta servicios a través de internet: su finalidad es dar a conocer mis proyectos y mi trayectoria profesional.",
        ],
      },
      {
        title: "Condiciones de uso",
        body: [
          "El acceso al sitio es gratuito y no requiere registro. Al navegar por él te comprometes a usarlo de forma lícita, sin dañar su funcionamiento ni intentar acceder a partes que no son públicas.",
        ],
      },
      {
        title: "Propiedad intelectual",
        body: [
          "Los textos, diseños, logotipos, imágenes y el código propio del sitio pertenecen a {name}, salvo que se indique otra cosa. Puedes enlazar y citar el contenido indicando la fuente; para cualquier otro uso, pide permiso antes.",
          "El código publicado en repositorios abiertos se rige por la licencia indicada en cada repositorio. Los nombres y marcas de terceros pertenecen a sus respectivos titulares.",
        ],
      },
      {
        title: "Responsabilidad",
        body: [
          "Intento que la información sea correcta y esté actualizada, pero no puedo garantizar que esté libre de errores ni que el sitio esté siempre disponible.",
          "Los enlaces a sitios externos se ofrecen por comodidad. No controlo su contenido ni respondo de él.",
        ],
      },
      {
        title: "Protección de datos",
        body: [
          "Cómo se tratan tus datos personales y qué cookies usa el sitio se explica en la política de privacidad, enlazada en el pie de página.",
        ],
      },
      {
        title: "Legislación aplicable",
        body: [
          "Este aviso legal se rige por la legislación española. Cualquier controversia se someterá a los juzgados y tribunales que correspondan conforme a la ley; si actúas como consumidor, a los de tu domicilio.",
        ],
      },
    ],
  },
  notFound: {
    code: "404",
    title: "Esta ruta no existe.",
    text: "Puede que la página se haya movido o que la dirección no sea correcta.",
    cta: "Volver al inicio",
  },
  error: {
    title: "Algo ha fallado.",
    text: "Se ha producido un error inesperado al cargar esta página.",
    retry: "Reintentar",
  },
};

export default es;
