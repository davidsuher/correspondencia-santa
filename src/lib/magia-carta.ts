export const ETIQUETAS_MAGIA = ["Agradecida", "Generosa", "Entrañable", "Llena de ilusión", "Esperanzadora", "Imaginativa", "Un deseo especial"] as const;
export interface MagiaCarta { etiquetas: (typeof ETIQUETAS_MAGIA)[number][]; explicacion: string; }

export function normalizarMagiaCarta(valor: unknown): MagiaCarta | undefined {
  if (!valor || typeof valor !== "object") return undefined;
  const { etiquetas, explicacion } = valor as Record<string, unknown>;
  if (!Array.isArray(etiquetas) || etiquetas.length < 1 || etiquetas.length > 2 ||
      !etiquetas.every((e) => typeof e === "string" && ETIQUETAS_MAGIA.includes(e as MagiaCarta["etiquetas"][number])) ||
      new Set(etiquetas).size !== etiquetas.length || typeof explicacion !== "string" ||
      !explicacion.trim() || explicacion.trim().length > 240) return undefined;
  return { etiquetas: etiquetas as MagiaCarta["etiquetas"], explicacion: explicacion.trim() };
}

export const ESQUEMA_RESPUESTA_SANTA = {
  type: "object",
  properties: {
    respuesta: { type: "string" },
    magiaCarta: {
      type: "object",
      properties: {
        etiquetas: { type: "array", items: { type: "string", enum: [...ETIQUETAS_MAGIA] }, minItems: 1, maxItems: 2 },
        explicacion: { type: "string" },
      },
      required: ["etiquetas", "explicacion"],
    },
  },
  required: ["respuesta", "magiaCarta"],
};

export function leerRespuestaSanta(texto: string): { respuesta: string; magiaCarta?: MagiaCarta } {
  const data = JSON.parse(texto) as Record<string, unknown>;
  if (!data || typeof data.respuesta !== "string" || !data.respuesta.trim() || data.respuesta.length > 20000) {
    throw new Error("Respuesta de Santa inválida");
  }
  return { respuesta: data.respuesta.trim(), magiaCarta: normalizarMagiaCarta(data.magiaCarta) };
}
