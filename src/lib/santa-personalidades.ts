export const PERSONALIDADES_SANTA = [
  { id: "clasico", nombre: "Clásico y tierno", descripcion: "El Santa de siempre: cálido, cariñoso y lleno de ilusión." },
  { id: "gamer", nombre: "Gamer", descripcion: "Espíritu navideño con guiños a videojuegos y misiones en equipo." },
  { id: "bromista", nombre: "Bromista", descripcion: "Sonrisas, ocurrencias y humor amable para toda la familia." },
  { id: "aventurero", nombre: "Mágico y aventurero", descripcion: "Un viaje de imaginación entre estrellas, elfos y paisajes nevados." },
  {"id":"sarcastico","nombre":"Sarcástico","descripcion":"Ironía ligera y cómplice, con cariño y sin burlas."},
  {"id":"grinch","nombre":"Grinch","descripcion":"Un Santa gruñón de buen corazón que termina contagiándose de Navidad."},
  {"id":"nostalgico","nombre":"Nostálgico","descripcion":"Recuerdos entrañables, tradiciones y el calor de las Navidades de antes."},
  {"id":"bohemio","nombre":"Bohemio","descripcion":"Un Santa creativo, soñador y cercano, entre poesía, música y estrellas."},
] as const;

export type PersonalidadSanta = (typeof PERSONALIDADES_SANTA)[number]["id"];
export const PERSONALIDAD_PREDETERMINADA: PersonalidadSanta = "clasico";

export function esPersonalidadSanta(valor: unknown): valor is PersonalidadSanta {
  return typeof valor === "string" && PERSONALIDADES_SANTA.some((opcion) => opcion.id === valor);
}

export function nombrePersonalidadSanta(valor?: PersonalidadSanta): string {
  return PERSONALIDADES_SANTA.find((opcion) => opcion.id === valor)?.nombre ?? PERSONALIDADES_SANTA[0].nombre;
}
