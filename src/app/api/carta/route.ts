import { FieldValue } from "@google-cloud/firestore";
import { firestore } from "@/lib/firestore";
import { ESQUEMA_RESPUESTA_SANTA, leerRespuestaSanta, type MagiaCarta } from "@/lib/magia-carta";
import { crearSantaSystemPrompt, INSTRUCCIONES_MAGIA_CARTA } from "@/lib/santa-prompt";
import { PERSONALIDAD_PREDETERMINADA } from "@/lib/santa-personalidades";
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import {
  guardarCarta,
  validarCartaInput,
} from "@/lib/santa";

const MODEL_NAME = "gemini-3.8-flash";

const ai = new GoogleGenAI({
  vertexai: true,
  project: "gdp-event-6eecm5",
  location: "global",
});

export const dynamic = "force-dynamic";

export { GET } from "../cartas/route";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "No se pudo leer el contenido de la carta enviada." },
      { status: 400 }
    );
  }

  const validacion = validarCartaInput(body);
  if (!validacion.ok) {
    return NextResponse.json({ error: validacion.error }, { status: 400 });
  }

  const { nombre, ciudad, carta, personalidad = PERSONALIDAD_PREDETERMINADA } = validacion.data;

  let respuesta = "";
  let magiaCarta: MagiaCarta | undefined;
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      config: {
        systemInstruction: crearSantaSystemPrompt(personalidad) + "\n\n" + INSTRUCCIONES_MAGIA_CARTA,
        responseMimeType: "application/json",
        responseJsonSchema: ESQUEMA_RESPUESTA_SANTA,
      },
      contents: JSON.stringify({ nombre, ciudad, carta }),
    });

    ({ respuesta, magiaCarta } = leerRespuestaSanta(response.text ?? ""));
  } catch (error) {
    console.error("Error al generar respuesta con Gemini:", error);
    return NextResponse.json(
      { error: "No se pudo conectar con el taller de Santa en este momento." },
      { status: 500 }
    );
  }

  if (!respuesta) {
    return NextResponse.json(
      { error: "Santa no pudo escribir su respuesta en este momento." },
      { status: 500 }
    );
  }

  const cartaGuardada = guardarCarta(validacion.data, respuesta);


  let persistida = false;
  try {
    await firestore.collection("cartas").doc(cartaGuardada.id).set({
      nombre,
      ciudad,
      carta,
      respuesta,
      personalidad,
      fechaCreacion: cartaGuardada.fechaCreacion,
      ...(magiaCarta ? { magiaCarta } : {}),
      createdAt: FieldValue.serverTimestamp(),
    });
    persistida = true;
  } catch (error) {
    console.error("Error al guardar la carta en Firestore:", error);
  }

  return NextResponse.json(
    {
      carta: { ...cartaGuardada, ...(magiaCarta ? { magiaCarta } : {}) },
      respuesta: cartaGuardada.respuesta,
      persistida,
      aviso: persistida ? undefined : "Santa respondió, pero no pudimos guardar tu carta en el historial. Puedes descargarla o imprimirla para conservarla.",
    },
    { status: 201 }
  );
}
