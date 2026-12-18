"use client";
import { useState } from "react";
import type { CartaRegistro } from "@/lib/santa";

export function AccionesPostal({ carta }: { carta: CartaRegistro }) {
  const [descargando, setDescargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function descargar() {
    setDescargando(true); setError(null);
    try {
      const response = await fetch("/api/postal/pdf", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(carta)});
      if (!response.ok) throw new Error("PDF no disponible");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href=url; link.download="postal-santa.pdf"; document.body.appendChild(link); link.click(); link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    } catch { setError("No pudimos descargar tu postal. Intenta de nuevo o elige Imprimir."); }
    finally { setDescargando(false); }
  }
  return <div className="postal-actions">
    <div className="postal-actions-buttons">
      <button type="button" onClick={descargar} disabled={descargando}>{descargando ? "Preparando PDF…" : "Descargar PDF"}</button>
      <button type="button" onClick={()=>window.print()}>Imprimir postal</button>
    </div>
    {error && <p role="alert">{error}</p>}
  </div>;
}
