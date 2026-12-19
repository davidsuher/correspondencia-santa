import { interpretarCarta } from "./interpretar-carta";
import { normalizarSaltosDeLinea } from "./texto-postal";
import { normalizarRevision, type RevisionPublicacion } from "./privacidad-cartas";
export const ETIQUETAS_MAGIA = ["Ilusión", "Gratitud", "Esperanza", "Nostalgia", "Tristeza", "Soledad", "Arrepentimiento", "Generosidad", "Ambición", "Humor", "Curiosidad", "Calma"] as const;
export interface MagiaCarta { etiquetas: (typeof ETIQUETAS_MAGIA)[number][]; explicacion: string; }
export function normalizarMagiaCarta(valor: unknown): MagiaCarta | undefined {
  if (!valor || typeof valor !== "object") return undefined;
  const { etiquetas, explicacion } = valor as Record<string, unknown>;
  const texto=typeof explicacion === "string" ? normalizarSaltosDeLinea(explicacion).replace(/\s+/g," ").trim() : "";
  if (!Array.isArray(etiquetas) || etiquetas.length !== 2 ||
      !etiquetas.every(e => typeof e === "string" && ETIQUETAS_MAGIA.includes(e as MagiaCarta["etiquetas"][number])) ||
      new Set(etiquetas).size !== 2 || typeof explicacion !== "string" ||
      !texto || texto.length > 240) return undefined;
  return { etiquetas: etiquetas as MagiaCarta["etiquetas"], explicacion: texto };
}
const etiquetaSchema={type:"string",enum:[...ETIQUETAS_MAGIA]};
export const ESQUEMA_RESPUESTA_SANTA = {
  type: "object",
  properties: {
    respuesta: { type: "string" },
    magiaCarta: {type:"object",properties:{etiquetas:{type:"array",items:etiquetaSchema,minItems:2,maxItems:2},explicacion:{type:"string"}},required:["etiquetas","explicacion"]},
    evidencias: {type:"array",minItems:2,maxItems:2,items:{type:"object",properties:{etiqueta:etiquetaSchema,cita:{type:"string"}},required:["etiqueta","cita"]}},
  },
  required: ["respuesta", "magiaCarta", "evidencias"],
};
export function esquemaRespuestaSanta(publicar: boolean) {
  if(!publicar) return ESQUEMA_RESPUESTA_SANTA;
  return {...ESQUEMA_RESPUESTA_SANTA,properties:{...ESQUEMA_RESPUESTA_SANTA.properties,
    revisionPublicacion:{type:"object",properties:{apta:{type:"boolean"},motivo:{type:"string",enum:["apta","datos_personales","contenido_inadecuado","incierta"]}},required:["apta","motivo"]}},required:[...ESQUEMA_RESPUESTA_SANTA.required,"revisionPublicacion"]};
}
const normalizarCita=(s:string)=>interpretarCarta(s).normalize("NFKD").replace(/\p{M}/gu,"").replace(/\s+/g," ").trim().toLocaleLowerCase("es");
export function leerRespuestaSanta(texto: string, original?: string): { respuesta: string; magiaCarta?: MagiaCarta; revisionPublicacion?: RevisionPublicacion } {
  if(!texto.trim()) throw new Error("respuesta_vacia");
  let data: Record<string, unknown>;
  try { data=JSON.parse(texto); } catch { throw new Error("json_invalido"); }
  if (!data || typeof data!=="object" || Array.isArray(data) || typeof data.respuesta !== "string" || !data.respuesta.trim() || data.respuesta.length > 20000) throw new Error("respuesta_invalida");
  const respuesta=normalizarSaltosDeLinea(data.respuesta).trim();
  if(!respuesta) throw new Error("respuesta_vacia");
  let magia=normalizarMagiaCarta(data.magiaCarta);
  if(!magia) {
    const etiquetas=(data.magiaCarta as MagiaCarta | undefined)?.etiquetas;
    throw new Error(Array.isArray(etiquetas) && etiquetas.some(e=>!ETIQUETAS_MAGIA.includes(e)) ? "etiqueta_fuera_catalogo" : "magia_invalida");
  }
  if(magia && original!==undefined) {
    const evidencias=data.evidencias;
    const carta=normalizarCita(original);
    if(!Array.isArray(evidencias) || evidencias.length!==2 || !magia.etiquetas.every(etiqueta=>evidencias.some(e=>
      e && e.etiqueta===etiqueta && typeof e.cita==="string" && e.cita.trim().length>0 && e.cita.length<=500 && carta.includes(normalizarCita(e.cita))))) magia=undefined;
  }
  if(!magia) throw new Error("evidencias_invalidas");
  return {respuesta,magiaCarta:magia,revisionPublicacion:normalizarRevision(data.revisionPublicacion)};
}
