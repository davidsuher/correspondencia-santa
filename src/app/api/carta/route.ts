import { FieldValue } from "@google-cloud/firestore";
import { firestore } from "@/lib/firestore";
import { esquemaRespuestaSanta, leerRespuestaSanta } from "@/lib/magia-carta";
import { crearSantaSystemPrompt, INSTRUCCIONES_MAGIA_CARTA, INSTRUCCIONES_PUBLICACION } from "@/lib/santa-prompt";
import { VERSION_CONSENTIMIENTO, VERSION_MODERACION, tieneDatosSensibles } from "@/lib/privacidad-cartas";
import { PERSONALIDAD_PREDETERMINADA } from "@/lib/santa-personalidades";
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { validarCartaInput, type CartaRegistro } from "@/lib/santa";

const ai=new GoogleGenAI({vertexai:true,project:"gdp-event-6eecm5",location:"global"});
export const dynamic="force-dynamic";
export { GET } from "../cartas/route";
export async function POST(request: Request) {
  let body:unknown;
  try {body=await request.json();} catch {return NextResponse.json({error:"No se pudo leer la carta."},{status:400});}
  const validacion=validarCartaInput(body);
  if(!validacion.ok) return NextResponse.json({error:validacion.error},{status:400});
  const {nombre,ciudad,carta,personalidad=PERSONALIDAD_PREDETERMINADA,publicar=false}=validacion.data;
  let salida: ReturnType<typeof leerRespuestaSanta> | undefined;
  for(let intento=0;intento<2;intento++) {
    try {
      const response=await ai.models.generateContent({model:"gemini-3.8-flash",config:{
        systemInstruction:crearSantaSystemPrompt(personalidad)+"\n\n"+INSTRUCCIONES_MAGIA_CARTA+(publicar ? "\n\n"+INSTRUCCIONES_PUBLICACION : "")+(intento ? "\nCorrige el formato: dos etiquetas distintas, explicación y citas literales que sustenten ambas. No inventes contexto." : ""),
        responseMimeType:"application/json",responseJsonSchema:esquemaRespuestaSanta(publicar),
      },contents:JSON.stringify({nombre,ciudad,carta})});
      const candidata=leerRespuestaSanta(response.text ?? "",carta);
      if(!salida || candidata.magiaCarta) salida=candidata;
      if(candidata.magiaCarta) break;
    } catch {
      // No original letters, prompts or model output in logs.
      console.error("No se pudo validar la generación de Santa.");
    }
  }
  if(!salida) return NextResponse.json({error:"Santa no pudo preparar una respuesta válida. Tu carta no se publicó; puedes intentar de nuevo."},{status:502,headers:{"Cache-Control":"no-store"}});
  const registro: CartaRegistro={id:crypto.randomUUID(),nombre,ciudad,carta,personalidad,respuesta:salida.respuesta,fechaCreacion:new Date().toISOString(),...(salida.magiaCarta ? {magiaCarta:salida.magiaCarta} : {})};
  let persistida=false,estadoPublicacion="privada";
  let mensajePublicacion="Tu carta es privada: no se guardó en el historial. Conserva tu postal descargándola o imprimiéndola antes de cerrar esta página.";
  let aviso: string | undefined=salida.magiaCarta ? undefined : "Santa respondió, pero no pudimos validar las etiquetas emocionales. No se publicó tu carta. Puedes intentar de nuevo.";
  if(publicar) {
    const textos=[nombre,ciudad,carta,salida.respuesta,salida.magiaCarta?.explicacion ?? ""];
    if(!salida.magiaCarta || salida.revisionPublicacion?.apta!==true || tieneDatosSensibles(textos)) {
      estadoPublicacion="no_publicada";
      mensajePublicacion="Recibiste tu respuesta de forma privada. La carta no pasó la revisión para el buzón público y no se guardó. No incluyas datos personales sensibles si deseas publicarla.";
    } else {
      try {
        await firestore.collection("cartas").doc(registro.id).set({...registro,
          consentimiento:{publicar:true,version:VERSION_CONSENTIMIENTO,registradoEn:FieldValue.serverTimestamp()},
          publicacion:{estado:"aprobada",version:VERSION_MODERACION,revisadaEn:FieldValue.serverTimestamp()},createdAt:FieldValue.serverTimestamp(),
        });
        persistida=true;estadoPublicacion="publicada";
        mensajePublicacion="Tu carta se publicó con tu consentimiento en el buzón compartido.";
      } catch {
        estadoPublicacion="no_publicada";
        mensajePublicacion="Tu respuesta está lista, pero no pudimos guardar la publicación. Puedes descargarla o imprimirla.";
        aviso="No se confirmó el guardado en el buzón público.";
        console.error("No se pudo guardar una publicación autorizada.");
      }
    }
  }
  return NextResponse.json({carta:registro,respuesta:registro.respuesta,persistida,estadoPublicacion,mensajePublicacion,...(aviso ? {aviso} : {})},{status:201,headers:{"Cache-Control":"no-store"}});
}
