/** Decode line-break artifacts in generated prose, without parsing the text as JSON again. */
export function normalizarSaltosDeLinea(texto: string): string {
  const partes=texto.replace(/\r\n?/g,"\n").split(/((?:https?:\/\/|www\.)[^\s\\]+|[A-Za-z]:\\[^\s]+)/gi);
  return partes.map((parte,i)=>{
    // URL paths and Windows paths can legitimately contain /n or backslash-n.
    if(i%2) return parte;
    return parte.replace(/\\+r\\+n|\\+n|\\+r/g,"\n")
      .replace(/(?:\/n){2,}(?=\s|$)/g,token=>"\n".repeat(token.length/2))
      .replace(/[ \t]*\n[ \t]*/g,"\n");
  }).join("");
}
export function separarCuerpoPostal(respuesta: string): string {
  return normalizarSaltosDeLinea(respuesta).replace(/\n\s*Santa Claus(?:,\s*Polo Norte)?\s*$/i, "").trimEnd();
}
