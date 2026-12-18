import { NextResponse } from "next/server";
import { firestore } from "@/lib/firestore";
import { cartaDesdeDocumento } from "@/lib/carta-documento";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await firestore.collection("cartas").orderBy("createdAt", "desc").limit(20).get();
    const cartas = snapshot.docs.map((doc) => cartaDesdeDocumento(doc.id, doc.data()));
    return NextResponse.json({ cartas }, { status: 200 });
  } catch (error) {
    console.error("Error al obtener cartas recientes de Firestore:", error);
    return NextResponse.json({ error: "No se pudieron obtener las cartas recientes." }, { status: 500 });
  }
}
