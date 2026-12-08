export type ServiceIcon =
  | "brain"
  | "workflow"
  | "cloud"
  | "database"
  | "handshake";

export type Service = {
  slug: string;
  number: string;
  title: string;
  /* Una línea para el submenú del header. */
  tagline: string;
  icon: ServiceIcon;
  summary: string;
  deliverables: string[];
  outcome: string;
  /* Video del eje (se abre al hacer clic). Sin `video` se ve una portada. */
  video?: string;
  poster?: string;
};

export const site = {
  name: "Evoluth",
  claim: "Transformación digital con control.",
  group: "Corporación Empresarial Eljuri",
  description:
    "Evoluth es la consultora de transformación digital de la Corporación Empresarial Eljuri. Trabajamos en procesos, tecnología, datos y alianzas, con la seguridad y el cumplimiento incluidos desde el inicio.",
  location: "Quito, Ecuador",
  hours: "Lunes a viernes · 08:30 a 18:00 (GMT-5)",
  coverage: "Ecuador y la región.",
};

export const nav = [
  /* `href` lleva a la sección del inicio; `page` es su página completa. */
  { label: "Trayectoria", href: "/#valores", page: "/valores" },
  { label: "Conócenos", href: "/#conocenos", page: "/conocenos" },
  { label: "Transformación", href: "/#convergencia", page: "/transformacion" },
  { label: "Productos", href: "/#productos", page: "/productos" },
  /* Sin sección en el inicio: lleva directo a su página. */
  { label: "Indicadores", href: "/indicadores", page: "/indicadores" },
];

/*
 * Videos. Coloca los archivos en /public/videos y escribe aquí la ruta
 * (por ejemplo "/videos/quienes-somos.mp4"). Mientras `src` esté vacío se
 * muestra una portada de marca en su lugar. `poster` es opcional (imagen
 * fija que se ve antes de que cargue el video).
 */
export type VideoItem = {
  slug: string;
  title: string;
  summary: string;
  src?: string;
  /* Fragmento corto y sin audio para la vista en línea; si falta se usa `src`. */
  preview?: string;
  poster?: string;
};

/* Video institucional de la sección Conócenos. */
export const companyVideo: VideoItem & { duration: string } = {
  slug: "conocenos",
  title: "Vinimos a evolucionar",
  summary: "Video de presentación de Evoluth.",
  duration: "Video de 4 minutos",
  src: "/videos/conocenos.mp4",
  preview: "/videos/conocenos-preview.mp4",
  poster: "/videos/conocenos.webp",
};

export const products: VideoItem[] = [
  {
    slug: "e-process",
    title: "E-Process",
    summary: "Levanta, documenta y gestiona los procesos de tu institución.",
    src: "/videos/e-process.mp4",
    preview: "/videos/e-process-preview.mp4",
    poster: "/videos/e-process.webp",
  },
  {
    slug: "e-agent",
    title: "E-Agent",
    summary: "Agentes virtuales de voz que hacen y atienden llamadas telefónicas por tu empresa.",
    src: "/videos/e-agent.mp4",
    preview: "/videos/e-agent-preview.mp4",
    poster: "/videos/e-agent.webp",
  },
  {
    slug: "e-query",
    title: "E-Query",
    summary: "Detecta a tiempo cuándo un vehículo de tu cartera cambia de dueño y prevén fraudes.",
    src: "/videos/e-query.mp4",
    preview: "/videos/e-query-preview.mp4",
    poster: "/videos/e-query.webp",
  },
  {
    slug: "e-compliance",
    title: "E-Compliance",
    summary: "Tu programa de cumplimiento normativo en una sola plataforma.",
    src: "/videos/e-compliance.mp4",
    preview: "/videos/e-compliance-preview.mp4",
    poster: "/videos/e-compliance.webp",
  },
  {
    slug: "e-risk",
    title: "E-Risk",
    summary: "Identifica, evalúa y da seguimiento a los riesgos de tu institución en un solo lugar.",
    src: "/videos/e-risk.mp4",
    preview: "/videos/e-risk-preview.mp4",
    poster: "/videos/e-risk.webp",
  },
  {
    slug: "e-shield-control",
    title: "E-Shield Control",
    summary: "Sistema de gestión de seguridad de la información (SGSI) para proteger y controlar los activos de información.",
    src: "/videos/e-shield-control.mp4",
    preview: "/videos/e-shield-control-preview.mp4",
    poster: "/videos/e-shield-control.webp",
  },
  {
    slug: "e-list",
    title: "E-List",
    summary: "Búsqueda de personas naturales o jurídicas en listas de observados.",
    src: "/videos/e-list.mp4",
    preview: "/videos/e-list-preview.mp4",
    poster: "/videos/e-list.webp",
  },
  {
    slug: "ia-local",
    title: "Inteligencia Artificial Local",
    summary: "Inteligencia artificial dentro de la red de tu empresa: tus datos no salen.",
    src: "/videos/ia-local.mp4",
    preview: "/videos/ia-local-preview.mp4",
    poster: "/videos/ia-local.webp",
  },
  {
    slug: "infraestructura",
    title: "Infraestructura",
    summary: "Arquitectura multicapa (N-capas) orientada a servicios y nativa de la nube (cloud-native).",
    src: "/videos/infraestructura.mp4",
    preview: "/videos/infraestructura-preview.mp4",
    poster: "/videos/infraestructura.webp",
  },
];

/*
 * Presentación de Indicadores. Puede ser una presentación web interactiva
 * (`html`, un archivo en /public/indicadores) o imágenes exportadas del
 * PowerPoint (`slides`). Sin ninguna de las dos se ve una portada.
 */
export type Deck = {
  title: string;
  slides: string[];
  /* Presentación web interactiva; tiene prioridad sobre `slides`. */
  html?: string;
  /* Opcional: PDF para descargar la presentación completa. */
  pdf?: string;
};

export const indicatorsDeck: Deck = {
  title: "Evoluth en indicadores",
  slides: [],
  html: "/indicadores/presentacion.html",
};

export const frameworks = [
  "ISO 31000",
  "ISO 27001",
  "ISO 27701",
  "ISO 22301",
  "ISO 9001",
  "ISO 37301",
  "NIST CSF 2.0",
  "COBIT",
  "ITIL 4",
  "LOPDP",
];

export const services: Service[] = [
  {
    slug: "madurez",
    number: "01",
    title: "Madurez digital",
    tagline: "Diagnóstico, hoja de ruta y gestión del cambio.",
    icon: "brain",
    summary:
      "Medimos qué tan preparada está tu empresa para cambiar: estrategia, liderazgo y habilidades del equipo. Con ese resultado armamos un plan para cerrar las brechas.",
    deliverables: [
      "Diagnóstico de madurez digital",
      "Estrategia y hoja de ruta",
      "Plan de capacitación del equipo",
      "Gobierno y gestión del cambio",
    ],
    outcome: "Sabes por dónde empezar y quién lo lidera.",
    video: "/videos/eje-madurez.mp4",
    poster: "/videos/eje-madurez.webp",
  },
  {
    slug: "procesos",
    number: "02",
    title: "Convergencia de procesos",
    tagline: "Procesos claros entre áreas y tareas automatizadas.",
    icon: "workflow",
    summary:
      "Vemos cómo se hace hoy el trabajo entre áreas, quitamos los pasos que sobran y automatizamos lo repetitivo.",
    deliverables: [
      "Levantamiento de procesos actuales",
      "Estandarización entre áreas",
      "Automatización de tareas repetitivas",
      "Flujos de aprobación digitales",
      "Indicadores por proceso",
    ],
    outcome: "Menos correos preguntando en qué va un trámite.",
    video: "/videos/eje-procesos.mp4",
    poster: "/videos/eje-procesos.webp",
  },
  {
    slug: "tecnologia",
    number: "03",
    title: "Convergencia tecnológica",
    tagline: "Arquitectura, integraciones, nube y ciberseguridad.",
    icon: "cloud",
    summary:
      "Revisamos tus sistemas, cómo se conectan y qué tan expuestos están. Te ayudamos a decidir qué mantener, qué integrar y qué reemplazar.",
    deliverables: [
      "Mapa de sistemas e integraciones",
      "Arquitectura objetivo",
      "Evaluación de ciberseguridad",
      "Plan de migración a la nube",
      "Criterios para elegir proveedores",
    ],
    outcome: "Una arquitectura que se puede explicar en una página.",
    video: "/videos/infraestructura.mp4",
    poster: "/videos/infraestructura.webp",
  },
  {
    slug: "datos",
    number: "04",
    title: "Convergencia de datos",
    tagline: "Gobierno de datos, calidad y tableros de gestión.",
    icon: "database",
    summary:
      "Definimos quién responde por cada dato, limpiamos lo que se usa para decidir y armamos reportes que la gerencia sí revisa.",
    deliverables: [
      "Gobierno de datos y responsables",
      "Calidad e integración de datos",
      "Tableros e informes de gestión",
      "Cumplimiento de la LOPDP",
    ],
    outcome: "Una sola cifra de ventas en todas las áreas.",
    video: "/videos/eje-datos.mp4",
    poster: "/videos/eje-datos.webp",
  },
  {
    slug: "industrial",
    number: "05",
    title: "Convergencia industrial",
    tagline: "Socios, banca abierta y medios de pago digitales.",
    icon: "handshake",
    summary:
      "Conectamos tu empresa con socios, proveedores y plataformas del sector: banca abierta, medios de pago o canales digitales que se comparten con otras empresas.",
    deliverables: [
      "Integración con socios y proveedores",
      "Banca abierta y APIs",
      "Medios de pago digitales",
      "Canales digitales compartidos",
    ],
    outcome: "Integraciones con reglas claras de seguridad y de datos.",
    video: "/videos/eje-industrial.mp4",
    poster: "/videos/eje-industrial.webp",
  },
];

export const corporateValues = [
  {
    title: "Desarrollo de personas",
    graphic: "personas" as const,
    body: "Fomentar el crecimiento personal y profesional de nuestros colaboradores. Impulsar el aprendizaje, liderazgo y la generación de oportunidades para potenciar al máximo el talento de nuestro equipo.",
  },
  {
    title: "Disciplina",
    graphic: "disciplina" as const,
    body: "Actuar con responsabilidad, orden y compromiso en todo lo que hacemos. La constancia y el cumplimiento de nuestras responsabilidades nos permiten alcanzar nuestras metas con integridad.",
  },
  {
    title: "Excelencia",
    graphic: "excelencia" as const,
    body: "Implica esforzarse por alcanzar los más altos estándares de calidad en todo lo que hacemos. Se refiere a un compromiso constante por mejorar.",
  },
  {
    title: "Respeto",
    graphic: "respeto" as const,
    body: "Valorar a cada persona, promoviendo un ambiente inclusivo, empático y colaborativo. Escuchamos activamente y reconocemos la diversidad de pensamientos, culturas y experiencias.",
  },
];

export const corporatePrinciples = [
  {
    title: "Enfoque al cliente",
    graphic: "cliente" as const,
    body: "Concebimos a nuestros clientes internos y externos como nuestra razón de ser y principal patrimonio. Nos comprometemos a brindar un servicio de excelencia, enfocado en generar experiencias únicas y duraderas, construyendo relaciones basadas en la confianza, honestidad y beneficio mutuo, con el objetivo de lograr su fidelidad, admiración y preferencia.",
  },
  {
    title: "Orgullo de marca",
    graphic: "marca" as const,
    body: "Representamos con orgullo y excelencia a las Empresas y sus marcas, conscientes de su impacto positivo en la economía, las comunidades y las familias que generamos empleo. Preservamos con responsabilidad la reputación organizacional, entendiendo que es un activo intangible construido a lo largo del tiempo.",
  },
];

export const serviceOptions = [
  "Aún no lo tengo claro",
  ...services.map((service) => service.title),
];
