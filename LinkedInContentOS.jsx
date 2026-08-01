import React, { useState, useMemo, useEffect } from "react";
import {
  Linkedin,
  Flame,
  BookOpen,
  Award,
  Target,
  Heart,
  Lightbulb,
  Calendar as CalendarIcon,
  LayoutDashboard,
  User,
  Sparkles,
  Check,
  X,
  RefreshCw,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Zap,
  MessageCircle,
  Send,
  Image as ImageIcon,
  AlertTriangle,
  CheckCircle2,
  Info,
  Rocket,
} from "lucide-react";

/* =============================================================================
   LinkedIn Content OS
   Un único archivo .jsx listo para usar como artifact de React.
   Datos mock por ahora — toda la capa de "IA" está aislada en funciones async
   con comentarios TODO para conectar una API real (OpenAI / Claude / Gemini).
   ============================================================================= */

/* -----------------------------------------------------------------------------
   PALETA / CONSTANTES DE MARCA
   Para colores arbitrarios usamos SIEMPRE style inline (no clases Tailwind
   dinámicas) porque Tailwind no procesa valores arbitrarios concatenados en
   runtime y los botones/pills aparecerían sin estilo.
--------------------------------------------------------------------------------*/
const BRAND = {
  bg: "#F8FAFC",
  blue: "#0A66C2",
  blueLight: "#E8F3FF",
  text: "#1F2937",
};

/* Los 5 tipos de contenido — la columna vertebral del sistema. */
const CONTENT_TYPES = {
  viralidad: {
    key: "viralidad",
    label: "Viralidad",
    purpose: "alcance",
    funnel: "TOFU",
    color: "#0A66C2",
    bg: "#E8F3FF",
    Icon: Flame,
  },
  valor: {
    key: "valor",
    label: "Valor",
    purpose: "educar",
    funnel: "TOFU/MOFU",
    color: "#1E88E5",
    bg: "#E3F2FD",
    Icon: BookOpen,
  },
  autoridad: {
    key: "autoridad",
    label: "Autoridad",
    purpose: "pruebas y casos",
    funnel: "MOFU",
    color: "#0B3D91",
    bg: "#DCE7F8",
    Icon: Award,
  },
  venta: {
    key: "venta",
    label: "Venta",
    purpose: "convertir",
    funnel: "BOFU",
    color: "#0091EA",
    bg: "#E0F4FE",
    Icon: Target,
  },
  personal: {
    key: "personal",
    label: "Personal",
    purpose: "conexión",
    funnel: "TOFU/MOFU",
    color: "#5DADE2",
    bg: "#EBF5FB",
    Icon: Heart,
  },
};

const TYPE_ORDER = ["viralidad", "valor", "autoridad", "venta", "personal"];

const DEFAULT_MIX = {
  viralidad: 30,
  valor: 30,
  autoridad: 20,
  venta: 10,
  personal: 10,
};

/* Opciones de onboarding */
const OBJECTIVE_OPTIONS = [
  "Alcance",
  "Leads",
  "Reuniones",
  "Ventas",
  "Autoridad",
  "Marca personal",
  "Comunidad",
  "Newsletter",
];
const FREQUENCY_OPTIONS = [
  { key: "3sem", label: "3 / semana" },
  { key: "5sem", label: "5 / semana" },
  { key: "diario", label: "Diario" },
  { key: "mensual", label: "Mensual" },
];
const TONE_OPTIONS = [
  "Directo",
  "Educativo",
  "Cercano",
  "Polarizador",
  "Premium",
  "Storytelling",
  "Técnico",
  "Minimalista",
];
const FORMAT_OPTIONS = [
  "Post texto",
  "Carrusel",
  "Vídeo corto",
  "Imagen",
  "Newsletter",
  "Guion talking head",
];
const LANGUAGE_OPTIONS = ["Español", "Inglés", "Bilingüe", "Portugués"];

/* =============================================================================
   CAPA IA (MOCKS)
   Cada función es async y trae un TODO para reemplazar por la llamada real.
   Manteniéndolas async hoy hace que el "cableado" a IA mañana sea trivial.
   ============================================================================= */

/* Helper: valores seguros del profile con fallbacks legibles. */
function profileVals(profile) {
  const P = profile || {};
  return {
    whatSell: P.whatSell || "tu solución",
    audience: P.audience || "tu cliente ideal",
    problem: P.problem || "su mayor problema",
    result: P.result || "el resultado que de verdad quieren",
    ticket: P.ticket || "",
    diff: P.differentiator || "tu enfoque diferencial",
    tone: (P.tone || "Directo").toLowerCase(),
  };
}

/* Pool de 4 variantes por tipo (20 plantillas). Cada variante referencia el
   profile para que el copy sea coherente con el negocio del usuario. */
async function buildVariantPool(profile) {
  // TODO: conectar API real (OpenAI / Claude / Gemini)
  const v = profileVals(profile);
  const t = (key) => CONTENT_TYPES[key];

  const pool = {
    viralidad: [
      {
        idea: `El error que casi todo ${v.audience} comete con ${v.problem}`,
        hook: `Nadie te lo dice, pero así se pierde dinero cada semana con ${v.problem}.`,
        cta: "¿Te ha pasado? Cuéntamelo en comentarios.",
        objective: "Máximo alcance orgánico atacando un dolor universal del nicho.",
        format: "Post texto",
        creative: {
          type: "Imagen de impacto",
          description: "Fondo azul de marca con una frase-gancho en tipografía grande.",
          mainText: `El error de ${v.problem} que cuesta más caro.`,
          imagePrompt: `Minimalist bold typography poster, deep LinkedIn blue background (#0A66C2), single white sentence about "${v.problem}", high contrast, professional`,
          structure: null,
        },
      },
      {
        idea: `Opinión impopular sobre ${v.whatSell}`,
        hook: `Voy a decir algo que a ${v.audience} no le va a gustar…`,
        cta: "¿De acuerdo o me equivoco? Debate abierto 👇",
        objective: "Generar conversación polarizada para disparar el alcance por comentarios.",
        format: "Post texto",
        creative: {
          type: "Solo texto",
          description: "Post sin imagen, apertura polémica en la primera línea.",
          mainText: "Opinión impopular (pero cierta).",
          imagePrompt: "N/A — post de solo texto, la primera línea es el creativo.",
          structure: null,
        },
      },
      {
        idea: `Lo que aprendí perdiendo tiempo con ${v.problem}`,
        hook: `Tardé demasiado en entender esto sobre ${v.problem}. Tú no deberías.`,
        cta: "Guarda este post para no olvidarlo.",
        objective: "Alcance vía storytelling vulnerable y guardados.",
        format: "Carrusel",
        creative: {
          type: "Carrusel",
          description: "Historia en 6 diapositivas con una lección por slide.",
          mainText: "6 lecciones que me habría gustado conocer antes.",
          imagePrompt: `Clean carousel slide, white background, LinkedIn blue accents, big number and short lesson about "${v.problem}"`,
          structure: [
            "Portada: el error",
            "Contexto: cómo empezó",
            "El punto de dolor",
            "El giro",
            "La lección",
            "Cierre + CTA",
          ],
        },
      },
      {
        idea: `Un dato que cambia cómo ${v.audience} ve ${v.problem}`,
        hook: `El 90% de ${v.audience} ignora este dato sobre ${v.problem}.`,
        cta: "¿Sabías este dato? Reacciona con 🔥 si te sorprende.",
        objective: "Alcance apoyado en un dato memorable y compartible.",
        format: "Imagen",
        creative: {
          type: "Imagen de dato",
          description: "Gráfico simple destacando una cifra grande.",
          mainText: "90%",
          imagePrompt: "Big single statistic on clean card, LinkedIn blue and white, minimalist data visualization",
          structure: null,
        },
      },
    ],
    valor: [
      {
        idea: `Cómo resolver ${v.problem} en 5 pasos`,
        hook: `Si tienes ${v.problem}, esto te ahorra semanas de prueba y error.`,
        cta: "Sigue mi perfil para más guías como esta.",
        objective: "Educar demostrando competencia y ganar seguidores cualificados.",
        format: "Carrusel",
        creative: {
          type: "Carrusel",
          description: "Guía práctica paso a paso, un paso por diapositiva.",
          mainText: `Guía: resolver ${v.problem} paso a paso.`,
          imagePrompt: `Educational carousel, numbered steps, white slides with blue headers, topic "${v.problem}"`,
          structure: ["Portada", "Paso 1", "Paso 2", "Paso 3", "Paso 4", "Paso 5 + CTA"],
        },
      },
      {
        idea: `El framework que usamos para ${v.result}`,
        hook: `Este es el framework exacto con el que ${v.audience} consigue ${v.result}.`,
        cta: "¿Lo quieres en PDF? Comenta 'framework'.",
        objective: "Aportar valor accionable y capturar leads por comentario.",
        format: "Post texto",
        creative: {
          type: "Diagrama",
          description: "Esquema del framework con 3-4 bloques conectados.",
          mainText: "El framework en una imagen.",
          imagePrompt: "Simple framework diagram, connected boxes, LinkedIn blue, clean corporate style",
          structure: null,
        },
      },
      {
        idea: `Checklist para evitar ${v.problem}`,
        hook: `Antes de empezar con ${v.whatSell}, revisa esta checklist.`,
        cta: "Guárdalo, te hará falta.",
        objective: "Valor tipo 'recurso guardable' que posiciona expertise.",
        format: "Imagen",
        creative: {
          type: "Checklist visual",
          description: "Lista con checks sobre fondo claro.",
          mainText: "Checklist de 7 puntos.",
          imagePrompt: "Clean checklist graphic, checkmarks, white and light blue, professional",
          structure: null,
        },
      },
      {
        idea: `3 mitos sobre ${v.problem} que te frenan`,
        hook: `Estos 3 mitos sobre ${v.problem} le cuestan resultados a ${v.audience}.`,
        cta: "¿Cuál te sorprendió más?",
        objective: "Educar desmontando creencias y abrir conversación.",
        format: "Carrusel",
        creative: {
          type: "Carrusel",
          description: "Mito vs. realidad, tres bloques.",
          mainText: "Mito vs. Realidad.",
          imagePrompt: "Myth vs reality carousel, two-column slides, blue and white",
          structure: ["Portada", "Mito 1", "Mito 2", "Mito 3", "Cierre + CTA"],
        },
      },
    ],
    autoridad: [
      {
        idea: `Caso real: cómo un cliente logró ${v.result}`,
        hook: `Un ${v.audience} llegó con ${v.problem}. Esto es lo que pasó en 90 días.`,
        cta: "¿Quieres un resultado así? Hablemos por DM.",
        objective: "Construir autoridad con prueba concreta y abrir conversación de venta.",
        format: "Post texto",
        creative: {
          type: "Antes / Después",
          description: "Comparativa visual de la situación inicial vs. resultado.",
          mainText: `De ${v.problem} a ${v.result}.`,
          imagePrompt: "Before and after comparison card, two panels, LinkedIn blue accents, corporate clean",
          structure: null,
        },
      },
      {
        idea: `Los números detrás de ${v.result}`,
        hook: `Sin humo: estos son los números reales detrás de ${v.result}.`,
        cta: "Comenta 'datos' y te cuento cómo replicarlo.",
        objective: "Autoridad basada en métricas verificables.",
        format: "Imagen",
        creative: {
          type: "Tarjeta de métricas",
          description: "3 KPIs destacados con contexto breve.",
          mainText: "Los KPIs que importan.",
          imagePrompt: "Metrics card with 3 KPIs, big numbers, blue and white, dashboard style",
          structure: null,
        },
      },
      {
        idea: `Lo que aprendí tras ayudar a decenas de ${v.audience}`,
        hook: `Después de trabajar con muchos ${v.audience}, hay un patrón claro.`,
        cta: "Sígueme si trabajas con esto de cerca.",
        objective: "Autoridad por volumen de experiencia y patrón detectado.",
        format: "Post texto",
        creative: {
          type: "Solo texto",
          description: "Reflexión con aprendizajes numerados.",
          mainText: "El patrón que se repite.",
          imagePrompt: "N/A — post de solo texto centrado en la reflexión.",
          structure: null,
        },
      },
      {
        idea: `Detrás de cámaras de cómo entregamos ${v.whatSell}`,
        hook: `Así trabajamos de verdad para conseguir ${v.result} (sin filtros).`,
        cta: "¿Te gustaría este proceso para ti? Te leo.",
        objective: "Autoridad por transparencia de proceso (prueba de método).",
        format: "Vídeo corto",
        creative: {
          type: "Vídeo corto",
          description: "Talking head o screen recording del proceso real.",
          mainText: "Detrás de cámaras.",
          imagePrompt: "N/A — vídeo. Miniatura con texto 'Detrás de cámaras' sobre fondo azul.",
          structure: [
            "0-3s: gancho verbal",
            "3-15s: el proceso",
            "15-40s: el resultado",
            "40-50s: CTA hablado",
          ],
        },
      },
    ],
    venta: [
      {
        idea: `Para quién es (y para quién NO) ${v.whatSell}`,
        hook: `${v.whatSell} no es para todos. Te digo exactamente para quién sí.`,
        cta: "¿Encajas? Escríbeme por DM y lo vemos.",
        objective: "Convertir cualificando y generando autoselección del lead.",
        format: "Post texto",
        creative: {
          type: "Sí / No",
          description: "Dos columnas: para quién sí y para quién no.",
          mainText: "¿Es para ti?",
          imagePrompt: "Two column 'for you / not for you' card, green and red accents on white, clean",
          structure: null,
        },
      },
      {
        idea: `Cómo empezar con ${v.whatSell} esta semana`,
        hook: `Si ${v.problem} te está costando dinero, este es el siguiente paso.`,
        cta: "Agenda una llamada — link en mi perfil.",
        objective: "Empuje directo a la acción para leads calientes (BOFU).",
        format: "Imagen",
        creative: {
          type: "Oferta clara",
          description: "Tarjeta con la propuesta y el siguiente paso.",
          mainText: v.ticket ? `Inversión desde ${v.ticket}` : "El siguiente paso, claro.",
          imagePrompt: "Clean offer card, single call to action, LinkedIn blue, professional B2B",
          structure: null,
        },
      },
      {
        idea: `La objeción #1 sobre ${v.whatSell} (y la verdad)`,
        hook: `"Es caro" no es la objeción real. Esta sí.`,
        cta: "¿Cuál es tu duda? Respondo por DM.",
        objective: "Convertir derribando la objeción principal de compra.",
        format: "Post texto",
        creative: {
          type: "Solo texto",
          description: "Objeción destacada y respuesta honesta.",
          mainText: "La objeción real.",
          imagePrompt: "N/A — solo texto, la objeción en la primera línea.",
          structure: null,
        },
      },
      {
        idea: `Testimonio: qué cambió tras trabajar juntos`,
        hook: `Esto me dijo un ${v.audience} tras conseguir ${v.result}.`,
        cta: "¿Quieres ser el próximo caso? Hablemos.",
        objective: "Convertir con prueba social directa (testimonio).",
        format: "Imagen",
        creative: {
          type: "Cita testimonial",
          description: "Testimonio entrecomillado con nombre y rol.",
          mainText: `"El mejor cambio para nuestro ${v.problem}."`,
          imagePrompt: "Testimonial quote card, quotation marks, white background with blue accent bar",
          structure: null,
        },
      },
    ],
    personal: [
      {
        idea: `Por qué empecé con ${v.whatSell}`,
        hook: `No empecé por dinero. Empecé por esto.`,
        cta: "¿Tú por qué empezaste lo tuyo? Te leo.",
        objective: "Conexión y confianza a través del propósito personal.",
        format: "Post texto",
        creative: {
          type: "Foto personal",
          description: "Foto real y cercana acompañando la historia.",
          mainText: "El porqué de todo esto.",
          imagePrompt: "Warm authentic professional portrait, natural light, candid, storytelling mood",
          structure: null,
        },
      },
      {
        idea: `Un error que me marcó (y lo que aprendí)`,
        hook: `Cometí un error que casi me cuesta el proyecto. Esto aprendí.`,
        cta: "¿Cuál fue tu mayor lección? Cuéntamela.",
        objective: "Conexión por vulnerabilidad honesta.",
        format: "Post texto",
        creative: {
          type: "Solo texto",
          description: "Relato personal con la lección al final.",
          mainText: "Mi mayor error.",
          imagePrompt: "N/A — solo texto, tono íntimo.",
          structure: null,
        },
      },
      {
        idea: `Un día normal trabajando en ${v.whatSell}`,
        hook: `Así es un día real detrás de ${v.whatSell} (nada glamuroso).`,
        cta: "¿Cómo es tu día? Compárteme una foto.",
        objective: "Cercanía mostrando el lado humano y cotidiano.",
        format: "Vídeo corto",
        creative: {
          type: "Vídeo cotidiano",
          description: "Clips cortos del día a día, estilo vlog.",
          mainText: "Un día conmigo.",
          imagePrompt: "N/A — vídeo vlog. Miniatura cálida y auténtica.",
          structure: ["Mañana", "Trabajo real", "Un imprevisto", "Cierre honesto"],
        },
      },
      {
        idea: `Lo que valoro de trabajar con ${v.audience}`,
        hook: `Trabajar con ${v.audience} me enseñó algo que no esperaba.`,
        cta: "Etiqueta a alguien con quien te encanta trabajar.",
        objective: "Conexión reforzando la relación con el cliente ideal.",
        format: "Imagen",
        creative: {
          type: "Foto de equipo",
          description: "Momento humano de colaboración.",
          mainText: "Gracias por tanto.",
          imagePrompt: "Candid team collaboration photo, warm, authentic, professional setting",
          structure: null,
        },
      },
    ],
  };

  // Adjuntamos metadatos de tipo (funnel) a cada variante.
  Object.keys(pool).forEach((key) => {
    pool[key] = pool[key].map((variant) => ({
      ...variant,
      type: key,
      funnel: t(key).funnel,
    }));
  });

  return pool;
}

/* Genera las 5 ideas iniciales (una por tipo de contenido). */
async function generateContentIdeas(profile) {
  // TODO: conectar API real (OpenAI / Claude / Gemini)
  const pool = await buildVariantPool(profile);
  return TYPE_ORDER.map((typeKey, i) => {
    const variants = pool[typeKey];
    const pick = variants[i % variants.length];
    return {
      id: `idea-${typeKey}`,
      ...pick,
      status: "pending", // pending | approved | discarded
    };
  });
}

/* Regenera una idea garantizando SIEMPRE una variante distinta.
   Preserva el id original para que React no remonte la card. */
async function regenerateIdea(profile, currentIdea) {
  // TODO: conectar API real (OpenAI / Claude / Gemini)
  const pool = await buildVariantPool(profile);
  const variants = pool[currentIdea.type] || [];
  const candidates = variants.filter((v) => v.idea !== currentIdea.idea);
  const source = candidates.length ? candidates : variants;
  const chosen = source[Math.floor(Math.random() * source.length)];
  return {
    ...currentIdea, // preserva id, status, type
    ...chosen,
    id: currentIdea.id,
    type: currentIdea.type,
    status: currentIdea.status,
  };
}

/* Distribuye las ideas aprobadas por días según la frecuencia elegida.
   diario = L-D · 5/semana = L-V · 3/semana = L-X-V · mensual = 4 semanas (L). */
async function generateCalendar(approvedIdeas, frequency) {
  // TODO: conectar API real (OpenAI / Claude / Gemini)
  if (!approvedIdeas.length) return [];

  const allowedByFreq = {
    diario: [1, 2, 3, 4, 5, 6, 0],
    "5sem": [1, 2, 3, 4, 5],
    "3sem": [1, 3, 5],
    mensual: [1], // un post por semana (lunes) → 4 semanas
  };
  const allowed = allowedByFreq[frequency] || allowedByFreq["3sem"];
  const weeks = frequency === "mensual" ? 6 : 6; // ventana de 6 semanas

  // Empezamos el lunes de la semana actual (cálculo robusto para domingo).
  const today = new Date();
  const monday = getMonday(today);

  const posts = [];
  let rotate = 0;
  for (let d = 0; d < weeks * 7; d++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + d);
    if (!allowed.includes(date.getDay())) continue;

    const idea = approvedIdeas[rotate % approvedIdeas.length];
    rotate++;
    const type = CONTENT_TYPES[idea.type];
    posts.push({
      id: `post-${formatLocalDate(date)}-${idea.id}`,
      dateStr: formatLocalDate(date),
      type: idea.type,
      funnel: type.funnel,
      format: idea.format,
      idea: idea.idea,
      hook: idea.hook,
      cta: idea.cta,
      objective: idea.objective,
      creative: idea.creative,
      status: "pending", // pending | approved
    });
  }
  return posts;
}

/* Detalle completo de un post: hooks, cuerpo, CTAs y creativo. */
async function generatePostDetail(post) {
  // TODO: conectar API real (OpenAI / Claude / Gemini)
  return {
    hooks: buildHookVariants(post),
    body: buildBody(post),
    ctas: buildCTAVariants(post),
    creative: post.creative,
  };
}

function buildHookVariants(post) {
  const base = post.hook;
  return {
    directo: base,
    curioso: `Hay algo que casi nadie mira aquí… ${base}`,
    polarizador: `Impopular pero cierto: ${base}`,
  };
}

async function regenerateHook(post, variant) {
  // TODO: conectar API real (OpenAI / Claude / Gemini)
  const pools = {
    directo: [
      post.hook,
      `Directo al grano: ${post.idea}.`,
      `Esto es lo que de verdad importa sobre ${post.idea}.`,
    ],
    curioso: [
      `Espera a leer esto antes de seguir con ${post.idea}.`,
      `Nadie te cuenta esta parte de ${post.idea}…`,
      `Hay un detalle en ${post.idea} que cambia todo.`,
    ],
    polarizador: [
      `Voy a decir lo que nadie dice sobre ${post.idea}.`,
      `Opinión impopular: ${post.idea} se hace mal casi siempre.`,
      `Si crees que dominas ${post.idea}, esto te va a incomodar.`,
    ],
  };
  const list = pools[variant] || pools.directo;
  return list[Math.floor(Math.random() * list.length)];
}

function buildBody(post) {
  return {
    apertura: post.hook,
    problema: `El problema es real: aquí se pierde tiempo, dinero y foco. ${post.idea} lo hace evidente.`,
    insight: `La clave que casi nadie ve: no es un problema de esfuerzo, es de método.`,
    desarrollo: `Vamos por partes. Primero el contexto, luego el marco de trabajo y, por último, la acción concreta que sí funciona.`,
    ejemplo: `Ejemplo rápido: alguien que aplicó esto pasó de estar atascado a tener claridad en cuestión de días.`,
    cierre: `Conclusión: no necesitas más información, necesitas un sistema. ${post.cta}`,
  };
}

function buildCTAVariants(post) {
  return {
    suave: post.cta,
    comentario: "Comenta una palabra clave y te lo mando por privado.",
    dm: "¿Lo hablamos por DM? Escríbeme y te ayudo directamente.",
  };
}

async function regenerateCTA(post, type) {
  // TODO: conectar API real (OpenAI / Claude / Gemini)
  const pools = {
    suave: [
      post.cta,
      "Sígueme para más ideas como esta.",
      "Guarda el post, te servirá pronto.",
    ],
    comentario: [
      "Comenta 'quiero' y te lo envío.",
      "¿Te resuena? Déjalo en comentarios 👇",
      "Comparte tu caso en comentarios, lo leo todo.",
    ],
    dm: [
      "Escríbeme por DM y lo vemos juntos.",
      "¿Hablamos? Te leo por privado.",
      "Manda un DM y te digo el siguiente paso.",
    ],
  };
  const list = pools[type] || pools.suave;
  return list[Math.floor(Math.random() * list.length)];
}

async function regenerateCreative(post) {
  // TODO: conectar API real (OpenAI / Claude / Gemini)
  const alt = {
    ...post.creative,
    mainText: `${post.creative.mainText} (variante nueva)`,
    imagePrompt: `${post.creative.imagePrompt} — alternate composition, fresh angle`,
  };
  return alt;
}

/* =============================================================================
   UTILIDADES DE FECHA
   Formateo LOCAL (yyyy-mm-dd manual) para evitar el desfase de toISOString().
   Cálculo del lunes robusto para cuando hoy es domingo.
   ============================================================================= */
function formatLocalDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getMonday(date) {
  const d = new Date(date);
  const dow = d.getDay(); // 0 = domingo
  const diff = dow === 0 ? -6 : 1 - dow;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function parseLocalDate(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const DAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTH_LABELS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/* =============================================================================
   COMPONENTES BASE
   ============================================================================= */
function Card({ children, className = "", onClick, hover = false, style = {} }) {
  const clickable = typeof onClick === "function";
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-slate-200 shadow-sm ${
        hover || clickable ? "transition-shadow hover:shadow-md" : ""
      } ${clickable ? "cursor-pointer" : ""} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

function Button({
  children,
  variant = "primary",
  onClick,
  disabled = false,
  type = "button",
  className = "",
  full = false,
}) {
  const styles = {
    primary: { backgroundColor: BRAND.blue, color: "#FFFFFF", border: "1px solid transparent" },
    secondary: { backgroundColor: BRAND.blueLight, color: BRAND.blue, border: "1px solid transparent" },
    ghost: { backgroundColor: "transparent", color: "#475569", border: "1px solid transparent" },
    outline: { backgroundColor: "#FFFFFF", color: "#334155", border: "1px solid #CBD5E1" },
    success: { backgroundColor: "#16A34A", color: "#FFFFFF", border: "1px solid transparent" },
    danger: { backgroundColor: "#FFFFFF", color: "#DC2626", border: "1px solid #FCA5A5" },
  };
  const base = styles[variant] || styles.primary;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
        full ? "w-full" : ""
      } ${className}`}
      style={{
        ...base,
        opacity: disabled ? 0.4 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

function Badge({ children, color = "slate", className = "" }) {
  const palette = {
    blue: { bg: "#E8F3FF", text: "#0A66C2" },
    slate: { bg: "#F1F5F9", text: "#475569" },
    emerald: { bg: "#DCFCE7", text: "#15803D" },
    amber: { bg: "#FEF3C7", text: "#B45309" },
    rose: { bg: "#FFE4E6", text: "#BE123C" },
  };
  const c = palette[color] || palette.slate;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
      style={{ backgroundColor: c.bg, color: c.text }}
    >
      {children}
    </span>
  );
}

function TypePill({ typeKey, size = "sm" }) {
  const t = CONTENT_TYPES[typeKey];
  if (!t) return null;
  const Icon = t.Icon;
  const pad = size === "lg" ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs";
  const iconSize = size === "lg" ? 16 : 14;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${pad}`}
      style={{ backgroundColor: t.bg, color: t.color }}
    >
      <Icon size={iconSize} />
      {t.label}
    </span>
  );
}

function Section({ icon: Icon, title, action, children }) {
  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {Icon ? <Icon size={18} style={{ color: BRAND.blue }} /> : null}
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">{title}</h3>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

/* =============================================================================
   ERROR BOUNDARY (clase React)
   Muestra una card con el error y un botón "Volver a intentar" en vez de dejar
   la app en pantalla en blanco si algo crashea.
   ============================================================================= */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    // TODO: enviar a un servicio de logging (Sentry, etc.)
    console.error("LinkedIn Content OS error:", error, info);
  }
  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };
  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex min-h-screen items-center justify-center p-6"
          style={{ backgroundColor: BRAND.bg }}
        >
          <Card className="max-w-md p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: "#FFE4E6" }}>
              <AlertTriangle size={24} style={{ color: "#BE123C" }} />
            </div>
            <h2 className="mb-2 text-lg font-bold text-slate-900">Algo ha fallado</h2>
            <p className="mb-4 text-sm text-slate-500">
              {this.state.error?.message || "Ha ocurrido un error inesperado en la aplicación."}
            </p>
            <Button variant="primary" onClick={this.handleRetry}>
              <RefreshCw size={16} /> Volver a intentar
            </Button>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}

/* =============================================================================
   FASE 1 — ONBOARDING (4 pasos + barra de progreso)
   ============================================================================= */
const EMPTY_PROFILE = {
  whatSell: "",
  audience: "",
  problem: "",
  result: "",
  ticket: "",
  differentiator: "",
  references: "",
  forbiddenWords: "",
  language: "Español",
  objectives: ["Autoridad"],
  frequency: "3sem",
  tone: "Directo",
  formats: ["Post texto", "Carrusel"],
  mix: { ...DEFAULT_MIX },
};

function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-slate-400">{hint}</span> : null}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-[#0A66C2] focus:ring-2 focus:ring-[#E8F3FF]";

function Pill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border px-3 py-1.5 text-sm font-medium transition-all"
      style={
        active
          ? { backgroundColor: BRAND.blue, color: "#FFFFFF", borderColor: BRAND.blue }
          : { backgroundColor: "#FFFFFF", color: "#475569", borderColor: "#CBD5E1" }
      }
    >
      {children}
    </button>
  );
}

function Onboarding({ initial, onComplete }) {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState(initial || EMPTY_PROFILE);
  const totalSteps = 4;

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const toggleMulti = (field, value) =>
    setDraft((d) => {
      const arr = d[field].includes(value)
        ? d[field].filter((x) => x !== value)
        : [...d[field], value];
      return { ...d, [field]: arr };
    });

  const mixTotal = TYPE_ORDER.reduce((sum, k) => sum + Number(draft.mix[k] || 0), 0);
  const mixOk = mixTotal === 100;

  const canNext = () => {
    if (step === 1) return draft.whatSell.trim() && draft.audience.trim();
    if (step === 4) return mixOk;
    return true;
  };

  const next = () => {
    if (step < totalSteps) setStep((s) => s + 1);
    else onComplete(draft);
  };
  const back = () => setStep((s) => Math.max(1, s - 1));

  const stepTitles = [
    "Háblanos de tu negocio",
    "Posicionamiento y voz",
    "Objetivos y formato",
    "Mix de contenido",
  ];

  return (
    <div className="mx-auto max-w-2xl">
      {/* Progreso */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-900">
            Paso {step} de {totalSteps}
          </span>
          <span className="text-slate-500">{stepTitles[step - 1]}</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${(step / totalSteps) * 100}%`, backgroundColor: BRAND.blue }}
          />
        </div>
      </div>

      <Card className="p-6">
        {step === 1 && (
          <div className="space-y-4">
            <Field label="¿Qué vendes?">
              <input className={inputClass} value={draft.whatSell} onChange={(e) => set({ whatSell: e.target.value })} placeholder="Ej: consultoría de LinkedIn para B2B" />
            </Field>
            <Field label="¿A quién ayudas?">
              <input className={inputClass} value={draft.audience} onChange={(e) => set({ audience: e.target.value })} placeholder="Ej: fundadores de agencias" />
            </Field>
            <Field label="¿Qué problema resuelves?">
              <input className={inputClass} value={draft.problem} onChange={(e) => set({ problem: e.target.value })} placeholder="Ej: no generar leads en frío" />
            </Field>
            <Field label="¿Qué resultado consiguen?">
              <input className={inputClass} value={draft.result} onChange={(e) => set({ result: e.target.value })} placeholder="Ej: 10 reuniones cualificadas al mes" />
            </Field>
            <Field label="Ticket medio">
              <input className={inputClass} value={draft.ticket} onChange={(e) => set({ ticket: e.target.value })} placeholder="Ej: 3.000 €" />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <Field label="Diferenciador único">
              <textarea className={inputClass} rows={3} value={draft.differentiator} onChange={(e) => set({ differentiator: e.target.value })} placeholder="¿Qué te hace distinto de todos los demás?" />
            </Field>
            <Field label="Referentes / competidores" hint="Separados por comas">
              <input className={inputClass} value={draft.references} onChange={(e) => set({ references: e.target.value })} placeholder="Ej: Justin Welsh, Dan Koe" />
            </Field>
            <Field label="Palabras prohibidas" hint="Términos que nunca deben aparecer">
              <input className={inputClass} value={draft.forbiddenWords} onChange={(e) => set({ forbiddenWords: e.target.value })} placeholder="Ej: sinergia, disruptivo" />
            </Field>
            <Field label="Idioma">
              <div className="flex flex-wrap gap-2">
                {LANGUAGE_OPTIONS.map((lang) => (
                  <Pill key={lang} active={draft.language === lang} onClick={() => set({ language: lang })}>
                    {lang}
                  </Pill>
                ))}
              </div>
            </Field>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <Field label="Objetivo principal" hint="Puedes elegir varios">
              <div className="flex flex-wrap gap-2">
                {OBJECTIVE_OPTIONS.map((o) => (
                  <Pill key={o} active={draft.objectives.includes(o)} onClick={() => toggleMulti("objectives", o)}>
                    {o}
                  </Pill>
                ))}
              </div>
            </Field>
            <Field label="Frecuencia">
              <div className="flex flex-wrap gap-2">
                {FREQUENCY_OPTIONS.map((f) => (
                  <Pill key={f.key} active={draft.frequency === f.key} onClick={() => set({ frequency: f.key })}>
                    {f.label}
                  </Pill>
                ))}
              </div>
            </Field>
            <Field label="Tono">
              <div className="flex flex-wrap gap-2">
                {TONE_OPTIONS.map((tn) => (
                  <Pill key={tn} active={draft.tone === tn} onClick={() => set({ tone: tn })}>
                    {tn}
                  </Pill>
                ))}
              </div>
            </Field>
            <Field label="Formatos preferidos" hint="Puedes elegir varios">
              <div className="flex flex-wrap gap-2">
                {FORMAT_OPTIONS.map((f) => (
                  <Pill key={f} active={draft.formats.includes(f)} onClick={() => toggleMulti("formats", f)}>
                    {f}
                  </Pill>
                ))}
              </div>
            </Field>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <p className="text-sm text-slate-500">
              Ajusta el peso de cada tipo de contenido. La suma debe ser exactamente 100%.
            </p>
            {TYPE_ORDER.map((k) => {
              const t = CONTENT_TYPES[k];
              return (
                <div key={k}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <TypePill typeKey={k} />
                    <span className="text-sm font-bold" style={{ color: t.color }}>
                      {draft.mix[k]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={draft.mix[k]}
                    onChange={(e) => set({ mix: { ...draft.mix, [k]: Number(e.target.value) } })}
                    className="w-full"
                    style={{ accentColor: t.color }}
                  />
                </div>
              );
            })}
            <div
              className="flex items-center justify-between rounded-xl px-4 py-3"
              style={{
                backgroundColor: mixOk ? "#DCFCE7" : "#FEF3C7",
                color: mixOk ? "#15803D" : "#B45309",
              }}
            >
              <span className="text-sm font-semibold">
                {mixOk ? "Perfecto, suma 100%" : "La suma debe ser 100%"}
              </span>
              <span className="text-lg font-bold">{mixTotal}%</span>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          <Button variant="ghost" onClick={back} disabled={step === 1}>
            <ChevronLeft size={16} /> Atrás
          </Button>
          <Button variant="primary" onClick={next} disabled={!canNext()}>
            {step === totalSteps ? "Generar 5 ideas" : "Siguiente"}
            {step === totalSteps ? <Sparkles size={16} /> : <ChevronRight size={16} />}
          </Button>
        </div>
      </Card>
    </div>
  );
}

/* =============================================================================
   FASE 2 — PROPUESTA DE 5 IDEAS
   ============================================================================= */
function IdeaCard({ idea, onApprove, onRegenerate, onEdit, onDiscard, busy }) {
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(idea);

  useEffect(() => {
    setLocal(idea);
  }, [idea]);

  const t = CONTENT_TYPES[idea.type];
  const approved = idea.status === "approved";
  const discarded = idea.status === "discarded";

  const saveEdit = () => {
    onEdit(local);
    setEditing(false);
  };

  return (
    <Card
      className="flex flex-col p-5"
      style={{
        borderColor: approved ? "#86EFAC" : discarded ? "#E2E8F0" : t.bg,
        opacity: discarded ? 0.55 : 1,
        borderLeft: `4px solid ${t.color}`,
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <TypePill typeKey={idea.type} size="lg" />
        <div className="flex gap-1.5">
          <Badge color="slate">{idea.funnel}</Badge>
          <Badge color="blue">{idea.format}</Badge>
        </div>
      </div>

      {editing ? (
        <div className="space-y-2">
          <textarea className={inputClass} rows={2} value={local.idea} onChange={(e) => setLocal({ ...local, idea: e.target.value })} />
          <textarea className={inputClass} rows={2} value={local.hook} onChange={(e) => setLocal({ ...local, hook: e.target.value })} />
          <input className={inputClass} value={local.cta} onChange={(e) => setLocal({ ...local, cta: e.target.value })} />
          <div className="flex gap-2">
            <Button variant="primary" onClick={saveEdit}>
              <Check size={16} /> Guardar
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <>
          <h3 className="mb-2 text-base font-bold leading-snug text-slate-900">{idea.idea}</h3>
          <p className="mb-2 text-sm italic text-slate-600">“{idea.hook}”</p>
          <div className="mb-2 flex items-start gap-2 text-sm text-slate-700">
            <Send size={14} className="mt-0.5 shrink-0" style={{ color: t.color }} />
            <span>{idea.cta}</span>
          </div>
          <div className="mb-2 flex items-start gap-2 text-sm text-slate-500">
            <ImageIcon size={14} className="mt-0.5 shrink-0" />
            <span>{idea.creative.description}</span>
          </div>
          <div className="mb-4 flex items-start gap-2 text-xs text-slate-400">
            <Target size={13} className="mt-0.5 shrink-0" />
            <span>{idea.objective}</span>
          </div>

          <div className="mt-auto flex flex-wrap gap-2">
            <Button variant={approved ? "success" : "outline"} onClick={() => onApprove(idea)}>
              <Check size={15} /> {approved ? "Aprobada" : "Aprobar"}
            </Button>
            <Button variant="secondary" onClick={() => onRegenerate(idea)} disabled={busy}>
              <RefreshCw size={15} className={busy ? "animate-spin" : ""} /> Regenerar
            </Button>
            <Button variant="ghost" onClick={() => setEditing(true)}>
              <Pencil size={15} /> Editar
            </Button>
            <Button variant="danger" onClick={() => onDiscard(idea)}>
              <Trash2 size={15} /> Descartar
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}

function IdeasProposal({ profile, ideas, setIdeas, onGenerateCalendar }) {
  const [busyId, setBusyId] = useState(null);

  const approvedCount = ideas.filter((i) => i.status === "approved").length;

  const updateIdea = (updated) =>
    setIdeas((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));

  const handleApprove = (idea) =>
    updateIdea({ ...idea, status: idea.status === "approved" ? "pending" : "approved" });

  const handleDiscard = (idea) =>
    updateIdea({ ...idea, status: idea.status === "discarded" ? "pending" : "discarded" });

  const handleEdit = (updated) => updateIdea(updated);

  const handleRegenerate = async (idea) => {
    setBusyId(idea.id);
    const fresh = await regenerateIdea(profile, idea);
    updateIdea(fresh);
    setBusyId(null);
  };

  let message = "Aprueba al menos una idea para poder generar tu calendario.";
  if (approvedCount > 0 && approvedCount < 5)
    message = `${approvedCount} ${approvedCount === 1 ? "lista" : "listas"}, puedes generar ya o afinar el resto.`;
  if (approvedCount === 5) message = "Todas aprobadas. ¡A construir!";

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Propuesta de contenido</h2>
          <p className="mt-1 text-sm text-slate-500">{message}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge color={approvedCount > 0 ? "emerald" : "slate"}>
            <Check size={13} /> {approvedCount}/5 aprobadas
          </Badge>
          <Button
            variant="primary"
            onClick={onGenerateCalendar}
            disabled={approvedCount === 0}
          >
            <CalendarIcon size={16} /> Generar calendario
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ideas.map((idea) => (
          <IdeaCard
            key={idea.id}
            idea={idea}
            busy={busyId === idea.id}
            onApprove={handleApprove}
            onRegenerate={handleRegenerate}
            onEdit={handleEdit}
            onDiscard={handleDiscard}
          />
        ))}
      </div>
    </div>
  );
}

/* =============================================================================
   FASE 3 — CALENDARIO (semanal + mensual)
   IMPORTANTE: useMemo va ANTES de cualquier return condicional para que el
   número de hooks no cambie entre renders (evita crash / pantalla en blanco).
   ============================================================================= */
function CalendarView({ calendar, onSelectPost }) {
  const [view, setView] = useState("week"); // week | month
  const [anchor, setAnchor] = useState(() => new Date());

  // --- HOOKS PRIMERO (nunca después de un return) ---
  const postsByDate = useMemo(() => {
    const map = {};
    (calendar || []).forEach((p) => {
      (map[p.dateStr] = map[p.dateStr] || []).push(p);
    });
    return map;
  }, [calendar]);

  const weekDays = useMemo(() => {
    const monday = getMonday(anchor);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  }, [anchor]);

  const monthGrid = useMemo(() => {
    const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const gridStart = getMonday(first);
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return d;
    });
  }, [anchor]);

  // --- RETURN CONDICIONAL (después de los hooks) ---
  if (!calendar || calendar.length === 0) {
    return (
      <Card className="p-10 text-center">
        <CalendarIcon size={32} className="mx-auto mb-3 text-slate-300" />
        <p className="text-sm text-slate-500">
          Aún no hay calendario. Aprueba ideas y pulsa “Generar calendario”.
        </p>
      </Card>
    );
  }

  const todayStr = formatLocalDate(new Date());

  const shift = (dir) => {
    const d = new Date(anchor);
    if (view === "week") d.setDate(d.getDate() + dir * 7);
    else d.setMonth(d.getMonth() + dir);
    setAnchor(d);
  };

  const title =
    view === "week"
      ? `Semana del ${weekDays[0].getDate()} de ${MONTH_LABELS[weekDays[0].getMonth()]}`
      : `${MONTH_LABELS[anchor.getMonth()]} ${anchor.getFullYear()}`;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold capitalize text-slate-900">{title}</h2>
        <div className="flex items-center gap-3">
          {/* Pill group semana/mes */}
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            {[
              { k: "week", label: "Semana" },
              { k: "month", label: "Mes" },
            ].map((opt) => (
              <button
                key={opt.k}
                onClick={() => setView(opt.k)}
                className="rounded-lg px-3 py-1.5 text-sm font-semibold transition-all"
                style={
                  view === opt.k
                    ? { backgroundColor: BRAND.blue, color: "#FFFFFF" }
                    : { backgroundColor: "transparent", color: "#64748B" }
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" onClick={() => shift(-1)}>
              <ChevronLeft size={16} /> Anterior
            </Button>
            <Button variant="secondary" onClick={() => setAnchor(new Date())}>
              Hoy
            </Button>
            <Button variant="outline" onClick={() => shift(1)}>
              Siguiente <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      </div>

      {view === "week" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {weekDays.map((d, i) => {
            const ds = formatLocalDate(d);
            const posts = postsByDate[ds] || [];
            const isToday = ds === todayStr;
            return (
              <div
                key={ds}
                className="rounded-2xl border bg-white p-3"
                style={{ borderColor: isToday ? BRAND.blue : "#E2E8F0" }}
              >
                <div className="mb-2 text-center">
                  <div className="text-xs font-semibold uppercase text-slate-400">{DAY_LABELS[i]}</div>
                  <div
                    className="mx-auto mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold"
                    style={isToday ? { backgroundColor: BRAND.blue, color: "#FFF" } : { color: "#334155" }}
                  >
                    {d.getDate()}
                  </div>
                </div>
                <div className="space-y-2">
                  {posts.map((p) => (
                    <PostChip key={p.id} post={p} onClick={() => onSelectPost(p)} />
                  ))}
                  {posts.length === 0 && (
                    <div className="py-2 text-center text-xs text-slate-300">—</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
            {DAY_LABELS.map((d) => (
              <div key={d} className="p-2 text-center text-xs font-semibold text-slate-400">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {monthGrid.map((d) => {
              const ds = formatLocalDate(d);
              const posts = postsByDate[ds] || [];
              const inMonth = d.getMonth() === anchor.getMonth();
              const isToday = ds === todayStr;
              return (
                <div
                  key={ds}
                  className="min-h-[92px] border-b border-r border-slate-100 p-1.5"
                  style={{ backgroundColor: inMonth ? "#FFFFFF" : "#FAFBFC", opacity: inMonth ? 1 : 0.5 }}
                >
                  <div
                    className="mb-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold"
                    style={isToday ? { backgroundColor: BRAND.blue, color: "#FFF" } : { color: "#94A3B8" }}
                  >
                    {d.getDate()}
                  </div>
                  <div className="space-y-1">
                    {posts.slice(0, 2).map((p) => (
                      <MiniPost key={p.id} post={p} onClick={() => onSelectPost(p)} />
                    ))}
                    {posts.length > 2 && (
                      <div className="text-[10px] font-semibold text-slate-400">+{posts.length - 2} más</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

function PostChip({ post, onClick }) {
  const t = CONTENT_TYPES[post.type];
  const done = post.status === "approved";
  return (
    <button
      onClick={onClick}
      className="w-full rounded-lg p-2 text-left transition-transform hover:scale-[1.02]"
      style={{ backgroundColor: t.bg, borderLeft: `3px solid ${t.color}` }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase" style={{ color: t.color }}>
          {t.label}
        </span>
        {done && <Check size={12} style={{ color: "#16A34A" }} />}
      </div>
      <p className="mt-0.5 line-clamp-2 text-xs font-medium text-slate-700">{post.idea}</p>
    </button>
  );
}

function MiniPost({ post, onClick }) {
  const t = CONTENT_TYPES[post.type];
  return (
    <button
      onClick={onClick}
      className="block w-full truncate rounded px-1.5 py-0.5 text-left text-[10px] font-medium"
      style={{ backgroundColor: t.bg, color: t.color }}
      title={post.idea}
    >
      {post.idea}
    </button>
  );
}

/* =============================================================================
   FASE 4 — PANEL DETALLE DEL POST (drawer lateral)
   ============================================================================= */
function Tabs({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const active = value === o.key;
        const Icon = o.icon;
        return (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
            style={
              active
                ? { backgroundColor: BRAND.blue, color: "#FFFFFF" }
                : { backgroundColor: "#F1F5F9", color: "#64748B" }
            }
          >
            {Icon ? <Icon size={13} /> : null}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function PostDetailDrawer({ post, onClose, onUpdatePost }) {
  const [detail, setDetail] = useState(null);
  const [hookTab, setHookTab] = useState("directo");
  const [ctaTab, setCtaTab] = useState("suave");
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    let alive = true;
    setDetail(null);
    generatePostDetail(post).then((d) => {
      if (alive) setDetail(d);
    });
    return () => {
      alive = false;
    };
  }, [post]);

  const t = CONTENT_TYPES[post.type];
  const dateLabel = (() => {
    const d = parseLocalDate(post.dateStr);
    return `${DAY_LABELS[(d.getDay() + 6) % 7]} ${d.getDate()} ${MONTH_LABELS[d.getMonth()]}`;
  })();

  const doRegenHook = async () => {
    setBusy("hook");
    const fresh = await regenerateHook(post, hookTab);
    setDetail((d) => ({ ...d, hooks: { ...d.hooks, [hookTab]: fresh } }));
    setBusy(null);
  };
  const doRegenCTA = async () => {
    setBusy("cta");
    const fresh = await regenerateCTA(post, ctaTab);
    setDetail((d) => ({ ...d, ctas: { ...d.ctas, [ctaTab]: fresh } }));
    setBusy(null);
  };
  const doRegenCreative = async () => {
    setBusy("creative");
    const fresh = await regenerateCreative(post);
    setDetail((d) => ({ ...d, creative: fresh }));
    setBusy(null);
  };

  const approved = post.status === "approved";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Header sticky */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-6 py-4 backdrop-blur">
          <div className="flex items-center gap-3">
            <TypePill typeKey={post.type} size="lg" />
            <span className="flex items-center gap-1.5 text-sm capitalize text-slate-500">
              <CalendarIcon size={14} /> {dateLabel}
            </span>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        {/* Cuerpo scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {!detail ? (
            <div className="flex items-center gap-2 py-10 text-sm text-slate-400">
              <RefreshCw size={16} className="animate-spin" /> Generando detalle…
            </div>
          ) : (
            <>
              {/* Objetivo estratégico */}
              <Section icon={Target} title="Objetivo estratégico">
                <Card className="p-4" style={{ backgroundColor: t.bg, borderColor: t.bg }}>
                  <p className="text-sm font-medium" style={{ color: t.color }}>
                    {post.objective}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <Badge color="slate">{post.funnel}</Badge>
                    <Badge color="blue">{post.format}</Badge>
                  </div>
                </Card>
              </Section>

              {/* Hook — 3 variantes con tabs */}
              <Section
                icon={Zap}
                title="Hook"
                action={
                  <Button variant="secondary" onClick={doRegenHook} disabled={busy === "hook"}>
                    <RefreshCw size={14} className={busy === "hook" ? "animate-spin" : ""} /> Regenerar
                  </Button>
                }
              >
                <Tabs
                  options={[
                    { key: "directo", label: "Directo" },
                    { key: "curioso", label: "Curioso" },
                    { key: "polarizador", label: "Polarizador" },
                  ]}
                  value={hookTab}
                  onChange={setHookTab}
                />
                <Card className="mt-3 p-4">
                  <p className="text-sm italic text-slate-700">“{detail.hooks[hookTab]}”</p>
                </Card>
              </Section>

              {/* Cuerpo del post — 6 bloques */}
              <Section icon={BookOpen} title="Cuerpo del post">
                <div className="space-y-2">
                  {[
                    ["Apertura", detail.body.apertura],
                    ["Problema", detail.body.problema],
                    ["Insight", detail.body.insight],
                    ["Desarrollo", detail.body.desarrollo],
                    ["Ejemplo", detail.body.ejemplo],
                    ["Cierre", detail.body.cierre],
                  ].map(([label, text]) => (
                    <div key={label} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-400">{label}</div>
                      <p className="text-sm text-slate-700">{text}</p>
                    </div>
                  ))}
                </div>
              </Section>

              {/* CTA — 3 variantes con tabs e iconos */}
              <Section
                icon={Send}
                title="Llamada a la acción"
                action={
                  <Button variant="secondary" onClick={doRegenCTA} disabled={busy === "cta"}>
                    <RefreshCw size={14} className={busy === "cta" ? "animate-spin" : ""} /> Regenerar
                  </Button>
                }
              >
                <Tabs
                  options={[
                    { key: "suave", label: "Suave", icon: Heart },
                    { key: "comentario", label: "Comentario", icon: MessageCircle },
                    { key: "dm", label: "DM", icon: Send },
                  ]}
                  value={ctaTab}
                  onChange={setCtaTab}
                />
                <Card className="mt-3 p-4">
                  <p className="text-sm text-slate-700">{detail.ctas[ctaTab]}</p>
                </Card>
              </Section>

              {/* Creativo recomendado */}
              <Section
                icon={ImageIcon}
                title="Creativo recomendado"
                action={
                  <Button variant="secondary" onClick={doRegenCreative} disabled={busy === "creative"}>
                    <RefreshCw size={14} className={busy === "creative" ? "animate-spin" : ""} /> Regenerar
                  </Button>
                }
              >
                <Card className="p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge color="blue">{detail.creative.type}</Badge>
                  </div>
                  <p className="mb-3 text-sm text-slate-600">{detail.creative.description}</p>
                  <div className="mb-3">
                    <div className="text-xs font-bold uppercase text-slate-400">Texto principal</div>
                    <p className="text-sm font-semibold text-slate-800">{detail.creative.mainText}</p>
                  </div>
                  <div className="mb-3">
                    <div className="mb-1 text-xs font-bold uppercase text-slate-400">Prompt para imagen</div>
                    <div className="rounded-xl bg-slate-900 p-3">
                      <code className="text-xs leading-relaxed text-emerald-300">{detail.creative.imagePrompt}</code>
                    </div>
                  </div>
                  {detail.creative.structure && (
                    <div>
                      <div className="mb-1 text-xs font-bold uppercase text-slate-400">
                        {post.format === "Vídeo corto" || post.format === "Guion talking head"
                          ? "Estructura del vídeo"
                          : "Estructura del carrusel"}
                      </div>
                      <ol className="space-y-1">
                        {detail.creative.structure.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                            <span
                              className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                              style={{ backgroundColor: t.color }}
                            >
                              {i + 1}
                            </span>
                            {s}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </Card>
              </Section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center gap-2 border-t border-slate-200 bg-white px-6 py-4">
          <Button
            variant={approved ? "outline" : "success"}
            onClick={() =>
              onUpdatePost({ ...post, status: approved ? "pending" : "approved" })
            }
          >
            {approved ? (
              <>
                <Clock size={16} /> Marcar pendiente
              </>
            ) : (
              <>
                <Check size={16} /> Aprobar post
              </>
            )}
          </Button>
          <Button variant="ghost">
            <Pencil size={16} /> Editar
          </Button>
        </div>
      </div>
    </div>
  );
}

/* =============================================================================
   FASE 5 — DASHBOARD DE EQUILIBRIO
   ============================================================================= */
function ProgressBar({ value, color }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full transition-all" style={{ width: `${value}%`, backgroundColor: color }} />
    </div>
  );
}

function BalanceDashboard({ calendar }) {
  const total = calendar.length;

  const byType = useMemo(() => {
    const counts = {};
    TYPE_ORDER.forEach((k) => (counts[k] = 0));
    calendar.forEach((p) => (counts[p.type] = (counts[p.type] || 0) + 1));
    return counts;
  }, [calendar]);

  const byFunnel = useMemo(() => {
    const f = { TOFU: 0, MOFU: 0, BOFU: 0 };
    calendar.forEach((p) => {
      const funnel = p.funnel;
      if (funnel === "BOFU") f.BOFU++;
      else if (funnel === "MOFU") f.MOFU++;
      else if (funnel === "TOFU") f.TOFU++;
      else {
        // TOFU/MOFU cuenta mitad y mitad
        f.TOFU += 0.5;
        f.MOFU += 0.5;
      }
    });
    return f;
  }, [calendar]);

  const pct = (n) => (total ? Math.round((n / total) * 100) : 0);

  const ventaPct = pct(byType.venta);
  const personalPct = pct(byType.personal);
  const valorPct = pct(byType.valor);
  const autoridadPct = pct(byType.autoridad);
  const tofuPct = total ? Math.round((byFunnel.TOFU / total) * 100) : 0;
  const bofuPct = total ? Math.round((byFunnel.BOFU / total) * 100) : 0;

  // Avisos inteligentes (reglas)
  const alerts = [];
  if (ventaPct > 30)
    alerts.push({ level: "warn", text: "Hay demasiados posts de venta. Reduce la presión comercial para no quemar a tu audiencia." });
  if (personalPct < 8)
    alerts.push({ level: "warn", text: "Falta contenido personal. Añade más humanidad para conectar y generar confianza." });
  if (valorPct > 40 && autoridadPct < 15)
    alerts.push({ level: "warn", text: "Mucho educativo, poca prueba. Añade casos y resultados para respaldar tu autoridad." });
  if (tofuPct > 40 && bofuPct >= 0 && bofuPct <= 15)
    alerts.push({ level: "good", text: "Buen equilibrio entre alcance y conversión." });
  if (alerts.length === 0)
    alerts.push({ level: "good", text: "Mix equilibrado. Tu calendario tiene una buena distribución estratégica." });

  const kpis = [
    { label: "Posts totales", value: total, color: BRAND.blue, Icon: CalendarIcon },
    { label: "Posts de venta", value: byType.venta, color: CONTENT_TYPES.venta.color, Icon: Target },
    { label: "Posts de autoridad", value: byType.autoridad, color: CONTENT_TYPES.autoridad.color, Icon: Award },
    { label: "Posts personales", value: byType.personal, color: CONTENT_TYPES.personal.color, Icon: Heart },
  ];

  if (total === 0) {
    return (
      <Card className="p-10 text-center">
        <LayoutDashboard size={32} className="mx-auto mb-3 text-slate-300" />
        <p className="text-sm text-slate-500">Genera tu calendario para ver el análisis de equilibrio.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Equilibrio de contenido</h2>
        <p className="mt-1 text-sm text-slate-500">Análisis estratégico de tu calendario.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">{k.label}</span>
              <k.Icon size={18} style={{ color: k.color }} />
            </div>
            <div className="mt-2 text-3xl font-bold" style={{ color: k.color }}>
              {k.value}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Distribución por tipo */}
        <Card className="p-5">
          <Section icon={LayoutDashboard} title="Distribución por tipo">
            <div className="space-y-3">
              {TYPE_ORDER.map((k) => {
                const t = CONTENT_TYPES[k];
                return (
                  <div key={k}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <TypePill typeKey={k} />
                      <span className="font-bold" style={{ color: t.color }}>
                        {pct(byType[k])}%
                      </span>
                    </div>
                    <ProgressBar value={pct(byType[k])} color={t.color} />
                  </div>
                );
              })}
            </div>
          </Section>
        </Card>

        {/* Distribución por funnel */}
        <Card className="p-5">
          <Section icon={Target} title="Distribución por funnel">
            <div className="space-y-3">
              {[
                { key: "TOFU", label: "TOFU · Alcance", color: "#0A66C2" },
                { key: "MOFU", label: "MOFU · Consideración", color: "#1E88E5" },
                { key: "BOFU", label: "BOFU · Conversión", color: "#0091EA" },
              ].map((f) => {
                const p = total ? Math.round((byFunnel[f.key] / total) * 100) : 0;
                return (
                  <div key={f.key}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-700">{f.label}</span>
                      <span className="font-bold" style={{ color: f.color }}>
                        {p}%
                      </span>
                    </div>
                    <ProgressBar value={p} color={f.color} />
                  </div>
                );
              })}
            </div>
          </Section>
        </Card>
      </div>

      {/* Avisos inteligentes */}
      <Card className="p-5">
        <Section icon={Info} title="Avisos inteligentes">
          <div className="space-y-2">
            {alerts.map((a, i) => {
              const good = a.level === "good";
              return (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-xl p-3"
                  style={{ backgroundColor: good ? "#DCFCE7" : "#FEF3C7" }}
                >
                  {good ? (
                    <CheckCircle2 size={18} style={{ color: "#15803D" }} className="mt-0.5 shrink-0" />
                  ) : (
                    <AlertTriangle size={18} style={{ color: "#B45309" }} className="mt-0.5 shrink-0" />
                  )}
                  <p className="text-sm font-medium" style={{ color: good ? "#15803D" : "#92400E" }}>
                    {a.text}
                  </p>
                </div>
              );
            })}
          </div>
        </Section>
      </Card>
    </div>
  );
}

/* =============================================================================
   LAYOUT: HEADER + SIDEBAR
   ============================================================================= */
function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: BRAND.blue }}>
            <Linkedin size={20} color="#FFFFFF" />
          </div>
          <div>
            <div className="text-sm font-bold leading-tight text-slate-900">LinkedIn Content OS</div>
            <div className="text-xs text-slate-400">Sistema de contenido B2B</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex"
            style={{ backgroundColor: "#DCFCE7", color: "#15803D" }}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "#16A34A" }} /> Sistema activo
          </span>
          <Button variant="primary">
            <Sparkles size={15} /> IA conectada
          </Button>
        </div>
      </div>
    </header>
  );
}

function Sidebar({ current, onNavigate, badges }) {
  const items = [
    { key: "perfil", label: "Perfil", Icon: User },
    { key: "ideas", label: "Ideas", Icon: Lightbulb },
    { key: "calendario", label: "Calendario", Icon: CalendarIcon },
    { key: "equilibrio", label: "Equilibrio", Icon: LayoutDashboard },
    { key: "ia", label: "Ajustes IA", Icon: Sparkles },
  ];
  return (
    <aside className="sticky top-[61px] hidden h-[calc(100vh-61px)] w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white p-4 lg:flex">
      <nav className="space-y-1">
        {items.map((it) => {
          const active = current === it.key;
          const badge = badges[it.key];
          return (
            <button
              key={it.key}
              onClick={() => onNavigate(it.key)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors"
              style={
                active
                  ? { backgroundColor: BRAND.blueLight, color: BRAND.blue }
                  : { backgroundColor: "transparent", color: "#475569" }
              }
            >
              <span className="flex items-center gap-3">
                <it.Icon size={18} />
                {it.label}
              </span>
              {badge != null && (
                <span
                  className="rounded-full px-2 py-0.5 text-xs font-bold"
                  style={
                    active
                      ? { backgroundColor: BRAND.blue, color: "#FFF" }
                      : { backgroundColor: "#F1F5F9", color: "#64748B" }
                  }
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Card promocional */}
      <div
        className="rounded-2xl p-4 text-white"
        style={{ background: "linear-gradient(135deg, #0A66C2 0%, #0B3D91 100%)" }}
      >
        <div className="mb-2 flex items-center gap-2">
          <Rocket size={16} />
          <span className="text-sm font-bold">Pro Tip</span>
        </div>
        <p className="text-xs leading-relaxed text-blue-100">
          Publica en tus mejores horas y responde cada comentario en la primera hora: el alcance se
          multiplica.
        </p>
      </div>
    </aside>
  );
}

/* =============================================================================
   APP INTERNA (estado global del flujo)
   ============================================================================= */
function AppInner() {
  const [profile, setProfile] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [calendar, setCalendar] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [view, setView] = useState("perfil"); // perfil | ideas | calendario | equilibrio | ia
  const [loading, setLoading] = useState(false);

  const approvedIdeas = ideas.filter((i) => i.status === "approved");

  const handleOnboardingComplete = async (p) => {
    setLoading(true);
    setProfile(p);
    const generated = await generateContentIdeas(p);
    setIdeas(generated);
    setLoading(false);
    setView("ideas");
  };

  const handleGenerateCalendar = async () => {
    setLoading(true);
    const cal = await generateCalendar(approvedIdeas, profile.frequency);
    setCalendar(cal);
    setLoading(false);
    setView("calendario");
  };

  const handleUpdatePost = (updated) => {
    setCalendar((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setSelectedPost(updated);
  };

  const badges = {
    perfil: profile ? "✓" : null,
    ideas: ideas.length ? `${approvedIdeas.length}/5` : null,
    calendario: calendar.length || null,
    equilibrio: calendar.length ? "★" : null,
    ia: null,
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: BRAND.bg, color: BRAND.text }}>
      <Header />
      <div className="mx-auto flex max-w-7xl">
        <Sidebar current={view} onNavigate={setView} badges={badges} />

        <main className="w-full flex-1 px-4 py-6 sm:px-6">
          {loading && (
            <div className="mb-4 flex items-center gap-2 text-sm text-slate-400">
              <RefreshCw size={16} className="animate-spin" /> Trabajando con la IA…
            </div>
          )}

          {view === "perfil" && (
            <Onboarding initial={profile || EMPTY_PROFILE} onComplete={handleOnboardingComplete} />
          )}

          {view === "ideas" &&
            (ideas.length ? (
              <IdeasProposal
                profile={profile}
                ideas={ideas}
                setIdeas={setIdeas}
                onGenerateCalendar={handleGenerateCalendar}
              />
            ) : (
              <EmptyState
                Icon={Lightbulb}
                text="Completa tu perfil para generar las 5 ideas."
                cta="Ir al perfil"
                onCta={() => setView("perfil")}
              />
            ))}

          {view === "calendario" && (
            <CalendarView calendar={calendar} onSelectPost={setSelectedPost} />
          )}

          {view === "equilibrio" && <BalanceDashboard calendar={calendar} />}

          {view === "ia" && <IASettings />}
        </main>
      </div>

      {selectedPost && (
        <PostDetailDrawer
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onUpdatePost={handleUpdatePost}
        />
      )}
    </div>
  );
}

function EmptyState({ Icon, text, cta, onCta }) {
  return (
    <Card className="p-10 text-center">
      <Icon size={32} className="mx-auto mb-3 text-slate-300" />
      <p className="mb-4 text-sm text-slate-500">{text}</p>
      {cta && (
        <Button variant="primary" onClick={onCta}>
          {cta}
        </Button>
      )}
    </Card>
  );
}

function IASettings() {
  return (
    <div className="mx-auto max-w-xl">
      <Card className="p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: BRAND.blueLight }}>
            <Sparkles size={20} style={{ color: BRAND.blue }} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Ajustes de IA</h2>
            <p className="text-sm text-slate-500">Arquitectura lista para conectar tu proveedor.</p>
          </div>
        </div>
        <p className="mb-4 text-sm text-slate-600">
          Ahora mismo el sistema usa datos mock. Cada función de generación está aislada con un
          comentario <code className="rounded bg-slate-100 px-1 text-xs">TODO</code> para reemplazarla
          por una llamada real a OpenAI, Claude o Gemini.
        </p>
        <div className="space-y-2">
          {[
            "buildVariantPool(profile)",
            "generateContentIdeas(profile)",
            "regenerateIdea(profile, currentIdea)",
            "generateCalendar(approvedIdeas, frequency)",
            "generatePostDetail(post)",
            "regenerateHook / regenerateCTA / regenerateCreative",
          ].map((fn) => (
            <div key={fn} className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "#16A34A" }} />
              <code className="text-xs text-slate-700">{fn}</code>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* =============================================================================
   EXPORT — App envuelta en el Error Boundary
   ============================================================================= */
export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  );
}
