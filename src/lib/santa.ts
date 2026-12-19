import type { MagiaCarta } from "./magia-carta";
import { esPersonalidadSanta, PERSONALIDAD_PREDETERMINADA, type PersonalidadSanta } from "./santa-personalidades";

export const MAX_CARTA_LENGTH = 500;
export const MAX_NOMBRE_LENGTH = 80;
export const MAX_CIUDAD_LENGTH = 80;
const MAX_CARTAS_EN_MEMORIA = 50;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
  personalidad?: PersonalidadSanta;
  publicar?: boolean;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  fechaCreacion: string;
  magiaCarta?: MagiaCarta;
  esMuestra?: boolean;
  muestraAdaptada?: boolean;
}

export type ValidacionCartaResult =
  | { ok: true; data: CartaInput }
  | { ok: false; error: string };

type PlantillaSanta = (datos: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},

¡Jo, jo, jo! Muchas gracias por enviarme tu hermosa carta desde ${ciudad}. Esta mañana, mientras nevaba suavemente sobre el taller, los elfos me la entregaron junto a una taza de chocolate caliente y no sabes la alegría que nos dio leer tus palabras.

Ya anoté tu mensaje con tinta dorada en nuestro gran libro de correspondencia. Rodolfo está practicando sus vuelos nocturnos para que su nariz brille más fuerte que nunca, y el trineo ya está casi listo para cruzar el cielo rumbo a ${ciudad}.

Sigue contagiando cariño y esperanza a quienes te rodean. ¡Nos vemos muy pronto bajo el brillo de las estrellas!

Con todo mi cariño navideño,
Santa Claus`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre},

Agradezco de corazón que te hayas tomado el tiempo de escribirme desde ${ciudad}. Tu carta llegó volando en el correo expreso del Polo Norte y fue recibida entre aplausos en la oficina postal de los elfos.

En estos días el taller está lleno de cascabeles, lazos rojos y risas. Mientras los elfos revisan los últimos detalles, yo ya estoy puliendo los patines del trineo y dándole unas ricas zanahorias a Rodolfo para el gran viaje que nos llevará por encima de los tejados de ${ciudad}.

Guarda siempre esa ilusión tan especial en tu corazón. Tu carta ya ocupa un lugar de honor junto a la chimenea.

Un abrazo gigante desde el Polo Norte,
Santa Claus`,

  ({ nombre, ciudad }) =>
    `¡Hola, ${nombre}!

¡Jo, jo, jo! Qué emoción recibir noticias tuyas desde ${ciudad}. Te agradezco muchísimo por tu carta; cada palabra nos recuerda por qué la Navidad es la época más mágica del año en el Polo Norte.

Los elfos clasificadores la sellaron con escarcha plateada en cuanto aterrizó en el buzón real. Ahora mismo estoy revisando la ruta en el mapa celeste junto a Rodolfo, asegurándonos de que el trineo tome el mejor viento hacia ${ciudad} en Nochebuena.

Deseo que tu hogar se llene de paz, risas y momentos inolvidables en estas fiestas.

Con afecto festivo,
Santa Claus`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},

Gracias por abrirme tu corazón y enviarme esta carta tan especial desde ${ciudad}. En cuanto llegó al Polo Norte, los elfos detuvieron un momento las máquinas de envolver regalos para escucharla conmigo frente al fuego.

Me llena de alegría saber cómo vives el espíritu navideño en ${ciudad}. Ten por seguro que Rodolfo ya tiene la nariz bien brillante y el trineo está cargado de buenos deseos para ti y para toda tu gente.

No dejes nunca de creer en la magia de los pequeños gestos. ¡Que tengas una Navidad luminosa!

Con cariño desde la tierra de la nieve,
Santa Claus`,

  ({ nombre, ciudad }) =>
    `Mi querido/a ${nombre},

¡Muchas gracias por tu carta desde ${ciudad}! El viento invernal la trajo directo hasta mi escritorio, y los elfos carteros aseguraron que venía perfumada con ilusión navideña.

Mientras preparo la lista del viaje nocturno, Rodolfo asoma la cabeza por la ventana del establo esperando el momento de guiar el trineo a través de las nubes rumbo a ${ciudad}. Cada carta como la tuya nos da energía extra para esta noche tan esperada.

Que la alegría, la salud y la calidez abracen cada rincón de tu hogar.

Con el mejor espíritu de la Navidad,
Santa Claus`,
];

/**
 * Valida y normaliza los datos recibidos para crear una carta.
 */
export function validarCartaInput(payload: unknown): ValidacionCartaResult {
  if (!payload || typeof payload !== "object") {
    return {
      ok: false,
      error: "El formato de la solicitud es inválido.",
    };
  }

  const record = payload as Record<string, unknown>;
  const nombre = typeof record.nombre === "string" ? record.nombre.trim() : "";
  const ciudad = typeof record.ciudad === "string" ? record.ciudad.trim() : "";
  const carta = typeof record.carta === "string" ? record.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return {
      ok: false,
      error: "Por favor completa tu nombre, tu ciudad y tu carta para Santa.",
    };
  }

  if (nombre.length > MAX_NOMBRE_LENGTH) {
    return {
      ok: false,
      error: `Tu nombre no puede superar los ${MAX_NOMBRE_LENGTH} caracteres.`,
    };
  }

  if (ciudad.length > MAX_CIUDAD_LENGTH) {
    return {
      ok: false,
      error: `Tu ciudad no puede superar los ${MAX_CIUDAD_LENGTH} caracteres.`,
    };
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return {
      ok: false,
      error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
    };
  }

  const personalidad = record.personalidad === undefined ? PERSONALIDAD_PREDETERMINADA : record.personalidad;
  if (!esPersonalidadSanta(personalidad)) {
    return { ok: false, error: "Elige una personalidad válida para Santa." };
  }

  return {
    ok: true,
    data: { nombre, ciudad, carta, personalidad, publicar: record.publicar === true },
  };
}

/**
 * Genera la respuesta postal de Santa Claus a partir de plantillas festivas.
 * Diseñada para reemplazarse fácilmente en el futuro por una llamada asíncrona
 * a un modelo de IA manteniendo la misma interfaz de entrada y salida.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  // Se conserva `carta` en la firma para facilitar la transición directa a un modelo de IA.
  const semilla = (carta.length + nombre.length + ciudad.length) % PLANTILLAS_SANTA.length;
  const indiceAleatorio = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const indice = (semilla + indiceAleatorio) % PLANTILLAS_SANTA.length;
  const plantilla = PLANTILLAS_SANTA[indice];

  return plantilla({ nombre, ciudad, carta });
}

const STORE_SYMBOL = Symbol.for("correspondencia-santa.cartas-store");

type GlobalWithStore = typeof globalThis & {
  [STORE_SYMBOL]?: CartaRegistro[];
};

function getCartasStore(): CartaRegistro[] {
  const globalObj = globalThis as GlobalWithStore;
  if (!globalObj[STORE_SYMBOL]) {
    globalObj[STORE_SYMBOL] = [];
  }
  return globalObj[STORE_SYMBOL];
}

/**
 * Guarda una carta y la respuesta de Santa en memoria (más reciente primero).
 */
export function guardarCarta(
  datos: CartaInput,
  respuesta: string
): CartaRegistro {
  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre: datos.nombre,
    ciudad: datos.ciudad,
    carta: datos.carta,
    personalidad: datos.personalidad ?? PERSONALIDAD_PREDETERMINADA,
    respuesta,
    fechaCreacion: new Date().toISOString(),
  };

  const store = getCartasStore();
  store.unshift(registro);
  if (store.length > MAX_CARTAS_EN_MEMORIA) {
    store.length = MAX_CARTAS_EN_MEMORIA;
  }

  return registro;
}

/**
 * Devuelve las cartas recientes almacenadas en memoria del servidor.
 */
export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getCartasStore()];
}
