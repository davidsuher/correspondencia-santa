import { IDS_MUESTRAS, TEXTOS_ADAPTADOS, datosDeMuestra, esMuestraAutorizada } from "@/lib/muestras-publicas";
import { esPublicacionAutorizada, tieneDatosSensibles } from "@/lib/privacidad-cartas";
import { NextResponse } from "next/server";
import { firestore } from "@/lib/firestore";
import { cartaDesdeDocumento } from "@/lib/carta-documento";
import { esFiltroHistorial, normalizarBusqueda } from "@/lib/historial-cartas";

export const dynamic = "force-dynamic";
interface Cursor { v: 1; q: string; p: string; t: number; id: string; }
function leerCursor(valor: string, q: string, p: string): Cursor {
  if(valor.length>4096 || !/^[A-Za-z0-9_-]+$/.test(valor)) throw new Error("Cursor inválido");
  const c=JSON.parse(Buffer.from(valor,"base64url").toString("utf8")) as Cursor;
  if(!c || c.v!==1 || c.q!==q || c.p!==p || !Number.isSafeInteger(c.t) || typeof c.id!=="string" || !c.id || c.id.length>1500 || c.id.includes("/")) throw new Error("Cursor inválido");
  return c;
}

export async function GET(request: Request) {
  const params=new URL(request.url).searchParams;
  const texto=params.get("q") ?? "", personalidad=params.get("personalidad") ?? "todas";
  const limiteTexto=params.get("limite") ?? "20";
  if(texto.length>100 || !esFiltroHistorial(personalidad) || !/^[1-9]\d?$/.test(limiteTexto) || Number(limiteTexto)>50) {
    return NextResponse.json({error:"La búsqueda o el tamaño de página no son válidos."},{status:400});
  }
  const q=normalizarBusqueda(texto), limite=Number(limiteTexto);
  let cursor: Cursor | null=null;
  try { if(params.has("cursor")) cursor=leerCursor(params.get("cursor")!,q,personalidad); }
  catch { return NextResponse.json({error:"La página solicitada no es válida. Reinicia la búsqueda."},{status:400}); }
  try {
    const coleccion=firestore.collection("cartas");
    // Full metadata coverage preserves substring/accent search and includes legacy records
    // without createdAt. Only the selected page's letter bodies are fetched and returned.
    const metadata=await coleccion.where("consentimiento.publicar","==",true).where("publicacion.estado","==","aprobada").select("nombre","ciudad","personalidad","createdAt","fechaCreacion","consentimiento","publicacion").get();
    const muestras=IDS_MUESTRAS.length ? await firestore.getAll(...IDS_MUESTRAS.map(id=>coleccion.doc(id)),{fieldMask:["nombre","ciudad","personalidad","createdAt","fechaCreacion","consentimiento","publicacion"]}) : [];
    const todos=new Map([...metadata.docs,...muestras.filter(doc=>doc.exists)].map(doc=>[doc.id,doc]));
    const autorizadas=[...todos.values()].filter(doc=>esPublicacionAutorizada(doc.data()!) || esMuestraAutorizada(doc.id,doc.updateTime,doc.data()!)).map(doc=>{
      const carta=cartaDesdeDocumento(doc.id,doc.data()!);
      return {carta,t:Number.isNaN(Date.parse(carta.fechaCreacion)) ? 0 : Date.parse(carta.fechaCreacion)};
    });
    const coincidencias=autorizadas.filter(({carta})=>(personalidad==="todas" || carta.personalidad===personalidad) &&
      (!q || normalizarBusqueda(carta.nombre).includes(q) || normalizarBusqueda(carta.ciudad).includes(q)))
      .sort((a,b)=>b.t-a.t || (a.carta.id===b.carta.id ? 0 : a.carta.id>b.carta.id ? -1 : 1));
    const restantes=cursor ? coincidencias.filter(({carta,t})=>t<cursor!.t || (t===cursor!.t && carta.id<cursor!.id)) : coincidencias;
    const pagina=restantes.slice(0,limite), hayMas=restantes.length>limite;
    const documentos=pagina.length ? await firestore.getAll(...pagina.map(({carta})=>coleccion.doc(carta.id))) : [];
    const porId=new Map(documentos.filter(doc=>doc.exists).map(doc=>[doc.id,doc]));
    const cartas=pagina.flatMap(({carta})=>{const doc=porId.get(carta.id);if(!doc) return [];
      const data=doc.data()!;
      const muestra=esMuestraAutorizada(doc.id,doc.updateTime,data);
      const c=cartaDesdeDocumento(doc.id,muestra ? datosDeMuestra(doc.id,data) : data);
      if((!esPublicacionAutorizada(data) && !muestra) || tieneDatosSensibles([c.nombre,c.ciudad,c.carta,c.respuesta,c.magiaCarta?.explicacion ?? ""])) return [];
      return [{...c,...(muestra ? {esMuestra:true,muestraAdaptada:Object.prototype.hasOwnProperty.call(TEXTOS_ADAPTADOS,doc.id)} : {})}];});
    const ultima=pagina.at(-1);
    const siguienteCursor=hayMas && ultima ? Buffer.from(JSON.stringify({v:1,q,p:personalidad,t:ultima.t,id:ultima.carta.id})).toString("base64url") : null;
    return NextResponse.json({cartas,total:coincidencias.length,totalPublicas:autorizadas.length,hayMas,siguienteCursor},{headers:{"Cache-Control":"no-store"}});
  } catch {
    console.error("No se pudo consultar el historial público.");
    return NextResponse.json({error:"No se pudo consultar el historial. Intenta de nuevo."},{status:500});
  }
}

