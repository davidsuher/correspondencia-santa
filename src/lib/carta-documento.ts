import { normalizarSaltosDeLinea } from "./texto-postal";
import { normalizarMagiaCarta } from "./magia-carta";
import type { CartaRegistro } from "./santa";
import { esPersonalidadSanta, PERSONALIDAD_PREDETERMINADA } from "./santa-personalidades";

export function cartaDesdeDocumento(id: string, data: Record<string, unknown>): CartaRegistro & { createdAt: string | null } {
  const timestamp = data.createdAt as { toDate?: () => Date } | undefined;
  let fechaCreacion = typeof data.fechaCreacion === "string" ? data.fechaCreacion : "";
  if (timestamp && typeof timestamp.toDate === "function") fechaCreacion = timestamp.toDate().toISOString();
  else if (typeof data.createdAt === "string") fechaCreacion = data.createdAt;
  return {
    id,
    nombre: typeof data.nombre === "string" ? data.nombre : "",
    ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
    carta: typeof data.carta === "string" ? data.carta : "",
    respuesta: typeof data.respuesta === "string" ? normalizarSaltosDeLinea(data.respuesta) : "",
    personalidad: esPersonalidadSanta(data.personalidad) ? data.personalidad : PERSONALIDAD_PREDETERMINADA,
    magiaCarta: normalizarMagiaCarta(data.magiaCarta),
    fechaCreacion,
    createdAt: fechaCreacion || null,
  };
}
