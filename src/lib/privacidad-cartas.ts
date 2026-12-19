export const VERSION_CONSENTIMIENTO = "publicacion-v1";
export const VERSION_MODERACION = "revision-v1";
export const AVISO_PRIVACIDAD = "Tu carta es privada por defecto. Si decides hacerla pública, podrá aparecer en Cartas recientes junto con tu nombre, ciudad, carta original, respuesta de Santa, personalidad, fecha, etiquetas y explicación emocional. Puedes recibir tu respuesta de Santa sin publicar tu carta.";

export interface RevisionPublicacion { apta: boolean; motivo: "apta" | "datos_personales" | "contenido_inadecuado" | "incierta"; }
export function normalizarRevision(valor: unknown): RevisionPublicacion | undefined {
  if(!valor || typeof valor!=="object") return undefined;
  const r=valor as RevisionPublicacion;
  if(typeof r.apta!=="boolean" || !["apta","datos_personales","contenido_inadecuado","incierta"].includes(r.motivo) || r.apta!==(r.motivo==="apta")) return undefined;
  return {apta:r.apta,motivo:r.motivo};
}
export function tieneDatosSensibles(textos: string[]): boolean {
  const text=textos.join("\n").normalize("NFKC");
  return /[\w.+-]+\s*@\s*[\w.-]+\.[a-z]{2,}/i.test(text) ||
    /(?:\+?\d[\d\s().-]{5,}\d)/.test(text) ||
    /(?:calle|avenida|av\.|domicilio|direcci[oó]n|c[oó]digo postal|c\.p\.)[^\n]{0,65}\d/i.test(text) ||
    /(?:mi correo|mi email|mi tel[eé]fono|mi celular|mi whatsapp|mi curp|mi domicilio|mi direcci[oó]n|mi escuela|mi colegio)\s*(?:es|:)/i.test(text) ||
    /(?:https?:\/\/|www\.)/i.test(text);
}
function fechaAuditoriaValida(valor: unknown): boolean {
  try {
    if(typeof valor === "string") return Number.isFinite(Date.parse(valor));
    if(valor && typeof valor === "object" && "toDate" in valor && typeof valor.toDate === "function") return Number.isFinite(valor.toDate().getTime());
  } catch { return false; }
  return false;
}
export function esPublicacionAutorizada(data: Record<string, unknown>): boolean {
  const consentimiento=data.consentimiento as Record<string,unknown> | undefined;
  const publicacion=data.publicacion as Record<string,unknown> | undefined;
  return consentimiento?.publicar===true && consentimiento.version===VERSION_CONSENTIMIENTO && fechaAuditoriaValida(consentimiento.registradoEn) &&
    publicacion?.estado==="aprobada" && publicacion.version===VERSION_MODERACION && fechaAuditoriaValida(publicacion.revisadaEn);
}
