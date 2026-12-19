import { normalizarMagiaCarta } from "./magia-carta";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb, type PDFFont } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import type { CartaRegistro } from "./santa";
import { nombrePersonalidadSanta } from "./santa-personalidades";
import { normalizarSaltosDeLinea, separarCuerpoPostal } from "./texto-postal";

export async function crearPostalPdf(carta: CartaRegistro): Promise<Uint8Array> {
  carta={...carta,respuesta:normalizarSaltosDeLinea(carta.respuesta)};
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const [bodyBytes, titleBytes] = await Promise.all([
    readFile(path.join(process.cwd(), "src/app/fonts/pdf-nunito.ttf")),
    readFile(path.join(process.cwd(), "src/app/fonts/pdf-playfair.ttf")),
  ]);
  const font = await pdf.embedFont(bodyBytes, { subset: true });
  const titleFont = await pdf.embedFont(titleBytes, { subset: true });
  const ink = rgb(.224,.169,.129), green = rgb(.071,.231,.165), gold = rgb(.70,.54,.25), red = rgb(.545,.094,.157);
  const width = 595.28, height = 841.89, left = 60, usableWidth = width - 120;
  let page = pdf.addPage([width,height]), y = height - 106;
  const safe = (text: string, face: PDFFont) => {
    const supported = new Set(face.getCharacterSet());
    return Array.from(text.replace(/\r\n?/g,"\n")).map(char => char === "\n" || supported.has(char.codePointAt(0)!) ? char : "[U+" + char.codePointAt(0)!.toString(16).toUpperCase() + "]").join("");
  };
  function decorate() {
    page.drawRectangle({x:26,y:26,width:width-52,height:height-52,color:rgb(1,.976,.925),borderColor:gold,borderWidth:.7});
    page.drawText("OFICINA POSTAL OFICIAL · POLO NORTE",{x:left,y:height-65,size:9,font,color:green});
    page.drawLine({start:{x:left,y:height-80},end:{x:width-left,y:height-80},color:gold,thickness:.6});
  }
  function ensure(space: number) {
    if (y - space < 66) { page=pdf.addPage([width,height]); decorate(); y=height-106; }
  }
  function wrapText(text: string, size: number, face: PDFFont, maxWidth=usableWidth): string[] {
    const lines: string[] = [];
    for (const paragraph of safe(text,face).split("\n")) {
      if (!paragraph.trim()) { lines.push(""); continue; }
      let line="";
      for (const word of paragraph.split(/\s+/)) {
        const candidate=line ? line+" "+word : word;
        if (face.widthOfTextAtSize(candidate,size) <= maxWidth) { line=candidate; continue; }
        if (line) { lines.push(line); line=""; }
        for (const char of Array.from(word)) {
          if (face.widthOfTextAtSize(line+char,size)>maxWidth && line) { lines.push(line); line=""; }
          line+=char;
        }
      }
      if (line) lines.push(line);
    }
    return lines;
  }
  function textBlock(text: string, size=12.5, face=font, color=ink, leading=size*1.55) {
    for (const line of wrapText(text,size,face)) {
      ensure(leading);
      if (line) page.drawText(line,{x:left,y,size,font:face,color});
      y-=line ? leading : leading*.65;
    }
  }
  decorate();
  textBlock("Una carta de Santa Claus",25,titleFont,red,34);
  y-=10;
  textBlock("Para: "+carta.nombre,16,titleFont);
  textBlock("Destino: "+carta.ciudad,11,font);
  textBlock("Santa · "+nombrePersonalidadSanta(carta.personalidad),10,font,green);
  const date = new Date(carta.fechaCreacion);
  if (!Number.isNaN(date.getTime())) textBlock("Fecha: "+new Intl.DateTimeFormat("es-MX",{day:"numeric",month:"long",year:"numeric"}).format(date),10,font);
  y-=16;
  textBlock(separarCuerpoPostal(carta.respuesta));
  const magia = normalizarMagiaCarta(carta.magiaCarta);
  if (magia) {
    const lines = wrapText(magia.explicacion,11,font,usableWidth-28);
    const panelHeight = 78 + lines.length*16;
    y-=14;
    ensure(panelHeight+14);
    const top=y;
    page.drawRectangle({x:left-2,y:top-panelHeight,width:usableWidth+4,height:panelHeight,color:rgb(.974,.947,.872),borderColor:gold,borderWidth:.7});
    page.drawText("La magia de tu carta",{x:left+14,y:top-23,size:14,font:titleFont,color:green});
    let tagX=left+14;
    for (const etiqueta of magia.etiquetas) {
      const tagWidth=font.widthOfTextAtSize(etiqueta,10)+18;
      page.drawRectangle({x:tagX,y:top-56,width:tagWidth,height:20,color:rgb(.918,.941,.875),borderColor:rgb(.65,.73,.60),borderWidth:.5});
      page.drawText(etiqueta,{x:tagX+9,y:top-50,size:10,font,color:green});
      tagX+=tagWidth+8;
    }
    lines.forEach((line,i)=>{if(line) page.drawText(line,{x:left+14,y:top-77-i*16,size:11,font,color:ink});});
    y=top-panelHeight-14;
  }
  ensure(92); y-=16;
  page.drawCircle({x:left+18,y:y-10,size:18,color:red,borderColor:gold,borderWidth:1});
  page.drawText("SC",{x:left+8,y:y-15,size:11,font:titleFont,color:rgb(1,.96,.88)});
  page.drawText("Santa Claus, Polo Norte",{x:left+49,y:y-15,size:17,font:titleFont,color:red});
  y-=62;
  if (carta.carta.trim()) {
    ensure(70);
    textBlock("Tu carta enviada",13,titleFont,green);
    y-=6;
    textBlock(carta.carta,11,font);
  }
  const pages=pdf.getPages();
  pages.forEach((p,i)=>p.drawText("Desde el Polo Norte, con amor · "+(i+1)+" / "+pages.length,{x:left,y:43,size:9,font,color:green}));
  pdf.setTitle("Carta de Santa para "+carta.nombre);
  pdf.setAuthor("Oficina Postal de Santa Claus");
  await pdf.attach(new TextEncoder().encode(["Para: "+carta.nombre,"Ciudad: "+carta.ciudad,"Personalidad: "+nombrePersonalidadSanta(carta.personalidad),"",carta.respuesta,...(magia ? ["", "La magia de tu carta", magia.etiquetas.join(" · "), magia.explicacion] : []),"",carta.carta].join("\n")),"carta-original.txt",{mimeType:"text/plain",description:"Texto original completo de la correspondencia"});
  return pdf.save();
}
