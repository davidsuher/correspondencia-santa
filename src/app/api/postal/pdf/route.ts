import { normalizarMagiaCarta } from "@/lib/magia-carta";
import { NextResponse } from "next/server";
import { crearPostalPdf } from "@/lib/postal-pdf";
import { esPersonalidadSanta, PERSONALIDAD_PREDETERMINADA } from "@/lib/santa-personalidades";

export const runtime = "nodejs";
export async function POST(request: Request) {
  let data;
  try { data = await request.json(); }
  catch { return NextResponse.json({error:"No se pudo leer la postal."},{status:400}); }
  try {
    if (!data || typeof data !== "object" || typeof data.nombre !== "string" || !data.nombre.trim() || data.nombre.length > 80 || typeof data.ciudad !== "string" || !data.ciudad.trim() || data.ciudad.length > 80 || typeof data.respuesta !== "string" || !data.respuesta.trim() || data.respuesta.length > 20000 || typeof data.carta !== "string" || data.carta.length > 500) {
      return NextResponse.json({error:"La postal no tiene un formato válido para descargar."},{status:400});
    }
    const bytes = await crearPostalPdf({
      id:"descarga", nombre:data.nombre, ciudad:data.ciudad, carta:data.carta, respuesta:data.respuesta,
      personalidad:esPersonalidadSanta(data.personalidad) ? data.personalidad : PERSONALIDAD_PREDETERMINADA,
      fechaCreacion:typeof data.fechaCreacion === "string" ? data.fechaCreacion : "",
      magiaCarta: normalizarMagiaCarta(data.magiaCarta),
    });
    return new Response(new Uint8Array(bytes),{headers:{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="postal-santa.pdf"',"Cache-Control":"no-store"}});
  } catch (error) {
    console.error("Error al preparar PDF:",error);
    return NextResponse.json({error:"No pudimos preparar el PDF. Intenta otra vez o usa Imprimir."},{status:500});
  }
}
