import { esPersonalidadSanta, type PersonalidadSanta } from "./santa-personalidades";
import type { CartaRegistro } from "./santa";

export type FiltroHistorial = PersonalidadSanta | "todas";
export interface PaginaCartas { cartas: CartaRegistro[]; total: number; totalPublicas: number; hayMas: boolean; siguienteCursor: string | null; }
export function normalizarBusqueda(valor: string): string {
  return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es").trim();
}
export function urlHistorial(q: string, personalidad: FiltroHistorial, cursor?: string | null): string {
  const params=new URLSearchParams({q,personalidad});
  if(cursor) params.set("cursor",cursor);
  return "/api/cartas?"+params.toString();
}
export function esFiltroHistorial(valor: string): valor is FiltroHistorial { return valor === "todas" || esPersonalidadSanta(valor); }
export function leerPaginaCartas(data: unknown): PaginaCartas {
  const p=data as PaginaCartas;
  if(!p || !Array.isArray(p.cartas) || !Number.isSafeInteger(p.total) || p.total<0 || !Number.isSafeInteger(p.totalPublicas) || p.totalPublicas<p.total || typeof p.hayMas!=="boolean" ||
    !(p.siguienteCursor===null || typeof p.siguienteCursor==="string") || (p.hayMas && !p.siguienteCursor)) throw new Error("Historial inválido");
  return p;
}
