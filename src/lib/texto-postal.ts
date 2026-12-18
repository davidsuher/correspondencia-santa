export function separarCuerpoPostal(respuesta: string): string {
  return respuesta.replace(/\n\s*Santa Claus(?:,\s*Polo Norte)?\s*$/i, "").trimEnd();
}
