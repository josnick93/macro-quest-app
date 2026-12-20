import type { ReactNode } from "react";
import {
  BookOpen,
  Calculator,
  ChevronDown,
  Cloud,
  LogIn,
  RefreshCw,
  ScanBarcode,
  Table2,
  Target,
  TrendingUp,
  Trophy,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { SystemWindow } from "@/components/SystemWindow";
import { LOGIN_URL } from "@/lib/auth";

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ScanBarcode,
    title: "Registra en segundos",
    text: "Escanea el código de barras, busca entre millones de productos o repite lo de ayer con un toque. Tus alimentos, recetas y comidas habituales siempre a mano.",
  },
  {
    icon: Target,
    title: "Objetivo hecho a tu medida",
    text: "Calcula tu gasto con tu edad, altura, peso y actividad (y tu % de grasa si lo sabes), y reparte las kcal y los macros según quieras definir, mantener o ganar.",
  },
  {
    icon: TrendingUp,
    title: "Se ajusta con tus datos reales",
    text: "Con tus pesajes y lo que registras calcula tu gasto real y te propone corregir el objetivo. La media de 7 días del peso te enseña la tendencia sin el ruido del día a día.",
  },
  {
    icon: Trophy,
    title: "Constancia que sube de nivel",
    text: "Misiones diarias y semanales, XP, rachas con escudo y una ficha de personaje con atributos que salen de tus hábitos. Premia registrar, nunca castiga comer más.",
  },
  {
    icon: Cloud,
    title: "En todos tus dispositivos",
    text: "Entra con Google y tu diario se guarda en la nube y se sincroniza. Sin conexión sigue funcionando y se pone al día al volver.",
  },
];

/** Pantallas de la app con datos inventados (public/img). */
const SHOTS = [
  { src: "/img/hoy.webp", title: "Hoy", alt: "Pantalla Hoy: las kcal que quedan, las barras de proteína, carbohidratos y grasa, y las misiones del día" },
  { src: "/img/progreso.webp", title: "Progreso", alt: "Pantalla Progreso: gráfica del peso con la media de 7 días, el ritmo actual y la fecha estimada del objetivo" },
  { src: "/img/ficha.webp", title: "Ficha de personaje", alt: "Ficha de personaje: nivel, experiencia y atributos de fuerza, vitalidad, disciplina e inteligencia" },
];

/** Herramientas que se usan sin cuenta (calculadora.html y alimentos.html). */
const TOOLS: { href: string; icon: LucideIcon; title: string; text: string }[] = [
  {
    href: "/calculadora",
    icon: Calculator,
    title: "Calculadora de calorías y macros",
    text: "Cuánto gastas y cuánto comer para perder grasa, mantener o ganar músculo, con las cuentas paso a paso.",
  },
  {
    href: "/alimentos",
    icon: Table2,
    title: "Tabla de alimentos",
    text: "Calorías, proteína, hidratos, grasa y fibra de más de 100 alimentos básicos, con buscador.",
  },
];

/** Páginas estáticas de public/ (se leen sin cuenta). */
const GUIDES = [
  { href: "/guia", title: "Calorías y macros", text: "De dónde salen tu gasto, tu objetivo y el reparto de macros, con un ejemplo." },
  { href: "/proteina", title: "Proteína: cuánta y de dónde", text: "Cuánta necesitas según tu objetivo y qué alimentos dan más por caloría." },
  { href: "/etiquetas", title: "Cómo leer una etiqueta", text: "La tabla nutricional, las frases del envase y el Nutri-Score, sin trampas." },
  { href: "/definir-o-volumen", title: "Definir o ganar volumen", text: "Cuál te conviene, a qué ritmo, cuánto dura cada etapa y cuándo cambiar." },
  { href: "/comer-y-entrenar", title: "Comer y entrenar", text: "Qué comer antes y después del entreno y qué importa de verdad." },
  { href: "/registrar", title: "Registrar sin agobios", text: "Crudo o cocinado, el aceite, comer fuera y cuánto error es normal." },
];

const STEPS = [
  "Entra con tu cuenta de Google.",
  "Rellena tu perfil en tres pasos: la app calcula tus kcal y macros.",
  "Registra tus comidas y cumple las misiones del día.",
];

const FAQ: { q: string; a: ReactNode }[] = [
  {
    q: "¿Es gratis de verdad?",
    a: "Sí, y con las mismas funciones para todo el mundo: no hay versión de pago. Para cubrir el servidor puede mostrar un único anuncio pequeño en algunas pantallas, nunca mientras registras una comida.",
  },
  {
    q: "¿Tengo que instalar algo?",
    a: "No. Funciona en el navegador del móvil y del ordenador. Si la quieres como una app más, usa «Añadir a pantalla de inicio» en el menú del navegador: se abre a pantalla completa y funciona sin conexión.",
  },
  {
    q: "¿De dónde salen los datos de los alimentos?",
    a: "Los productos con código de barras, de Open Food Facts, una base de datos abierta en la que colabora mucha gente. Los alimentos sin marca (fruta, carne, legumbres…) van incluidos en la app con valores medios. Si algo no cuadra con la etiqueta, lo corriges una vez y se queda corregido para ti.",
  },
  {
    q: "¿Hay que pesar todo lo que como?",
    a: (
      <>
        No. Pesar las primeras semanas ayuda a calibrar el ojo, sobre todo con aceite, pan y frutos secos; después basta con raciones. En la guía
        para <a className="text-primary underline" href="/registrar">registrar sin agobios</a> está explicado qué merece la pena pesar y qué no.
      </>
    ),
  },
  {
    q: "¿Qué pasa si un día me paso?",
    a: "Nada. Se ve en ámbar, no en rojo, no quita experiencia y la racha sigue. Un día suelto apenas mueve la media de la semana; lo que premia la app es que lo apuntes.",
  },
  {
    q: "¿Puedo llevarme mis datos o borrarlos?",
    a: "Cuando quieras, desde Perfil: puedes descargar una copia completa, sacar el diario en un archivo para Excel o borrar la cuenta con todo lo que hay en la nube.",
  },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display neon-text mb-3 px-1 text-sm font-bold tracking-[0.2em] uppercase">{title}</h2>
      {children}
    </section>
  );
}

function PageLink({ href, icon: Icon, title, text }: { href: string; icon: LucideIcon; title: string; text: string }) {
  return (
    <a href={href} className="system-window flex min-h-12 items-center gap-3 p-4">
      <Icon className="text-primary h-5 w-5 shrink-0" aria-hidden />
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="text-muted-foreground block text-sm">{text}</span>
      </span>
    </a>
  );
}

function Access({ offline, onRetry }: { offline: boolean; onRetry: () => void }) {
  return offline ? (
    <>
      <p className="text-over flex items-center gap-2 text-sm">
        <WifiOff className="h-4 w-4 shrink-0" /> Sin conexión. Hace falta internet para entrar la primera vez.
      </p>
      <button type="button" className="btn-primary mt-4 min-h-12 w-full" onClick={onRetry}>
        <RefreshCw className="h-4 w-4" /> Reintentar
      </button>
    </>
  ) : (
    // Un enlace normal: también funciona en la portada que va en el HTML, antes de que cargue React.
    <a href={LOGIN_URL} rel="nofollow" className="btn-primary min-h-12 w-full">
      <LogIn className="h-4 w-4" /> Entrar con Google
    </a>
  );
}

/**
 * Página pública y puerta de entrada: explica la app a quien llega sin sesión (y a los buscadores) y lleva al login.
 * Sin cuenta no se usa la app, así los datos están en la nube desde el primer día.
 * Al compilar se escribe también en index.html (src/static/render.tsx): por eso no lleva animación de entrada, que se
 * repetiría cuando React sustituye una por la otra.
 */
export function LoginPage({ offline, onRetry }: { offline: boolean; onRetry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-lg space-y-8 px-4 py-8">
      <SystemWindow title="Macro Quest" scan={false} className="animate-none">
        <h1 className="font-display text-3xl leading-tight font-bold">Cuenta calorías y macros como si fuera una partida</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Diario de comidas gratuito y en español: registra lo que comes, sigue tu peso, cumple misiones diarias y sube de nivel mientras
          llegas a tu objetivo.
        </p>
        <div className="mt-5">
          <Access offline={offline} onRetry={onRetry} />
        </div>
        <p className="text-muted-foreground mt-3 text-center text-xs">
          ¿Solo quieres saber cuánto comer?{" "}
          <a className="text-primary underline" href="/calculadora">
            Haz el cálculo sin cuenta
          </a>
        </p>
      </SystemWindow>

      <Section title="Por dentro">
        <ul className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2">
          {SHOTS.map((s) => (
            <li key={s.src} className="w-56 shrink-0 snap-start">
              <img src={s.src} alt={s.alt} width={600} height={1248} loading="lazy" className="border-border block h-auto w-full border" />
              <p className="text-muted-foreground mt-2 text-center text-xs">{s.title}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Qué hace">
        <ul className="space-y-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="system-window flex gap-3 p-4">
              <Icon className="text-primary mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-muted-foreground mt-1 text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Cómo empezar">
        <ol className="system-window space-y-3 p-4 text-sm">
          {STEPS.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="border-primary/60 bg-primary/10 font-display flex h-6 w-6 shrink-0 items-center justify-center border text-xs font-bold">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Sin cuenta">
        <ul className="space-y-2">
          {TOOLS.map(({ href, icon: Icon, title, text }) => (
            <li key={href}>
              <PageLink href={href} icon={Icon} title={title} text={text} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Guías">
        <ul className="space-y-2">
          {GUIDES.map((g) => (
            <li key={g.href}>
              <PageLink icon={BookOpen} {...g} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Preguntas frecuentes">
        <div className="system-window divide-border divide-y px-4">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown className="text-primary h-4 w-4 shrink-0 group-open:rotate-180" aria-hidden />
              </summary>
              <p className="text-muted-foreground pb-4 text-sm">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <SystemWindow scan={false} className="animate-none">
        <Access offline={offline} onRetry={onRetry} />
        <p className="text-muted-foreground mt-4 text-[11px]">
          Se guardan tu nombre, tu correo y una copia de tu diario, para que lo tengas en todos tus dispositivos y no se pierda. Puedes borrarlo
          todo cuando quieras desde Perfil.
        </p>
      </SystemWindow>

      <footer className="text-muted-foreground text-center text-[11px]">
        {[...TOOLS, ...GUIDES].map((g) => (
          <span key={g.href}>
            <a className="underline" href={g.href}>
              {g.title}
            </a>
            {" · "}
          </span>
        ))}
        <a className="underline" href="/sobre">
          Sobre Macro Quest
        </a>
        {" · "}
        <a className="underline" href="/privacidad">
          Privacidad
        </a>
        {" · "}
        <a className="underline" href="/condiciones">
          Condiciones
        </a>
        <p className="mt-2">Datos nutricionales de Open Food Facts (licencia ODbL).</p>
      </footer>
    </main>
  );
}
