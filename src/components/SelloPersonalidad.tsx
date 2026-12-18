import { esPersonalidadSanta, nombrePersonalidadSanta, type PersonalidadSanta } from "@/lib/santa-personalidades";

const SELLOS: Record<PersonalidadSanta, { motivo: string; trazado: string }> = {
  clasico: { motivo: "Con cariño", trazado: "M12 20S3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12Z" },
  gamer: { motivo: "Misión Navidad", trazado: "M7 8h10c3 0 4 3 4 8 0 3-3 3-5 0H8c-2 3-5 3-5 0 0-5 1-8 4-8ZM7 10v5m-2-2h4m6-1h.01m3 2h.01" },
  bromista: { motivo: "Correo con risas", trazado: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 14c2 4 6 4 8 0M8 9h.01M16 9h.01" },
  aventurero: { motivo: "Rumbo a la magia", trazado: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 8l-3 5-5 3 3-5 5-3ZM12 1v2m0 18v2M1 12h2m18 0h2" },
  sarcastico: { motivo: "Una pizca de ironía", trazado: "M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Zm12 1h2a3 3 0 0 1 0 6h-2M7 3v3m4-4v4m4-3v3M2 22h18" },
  grinch: { motivo: "Gruñón de corazón", trazado: "M12 21S4 16 4 10a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11ZM7 10l3 2m7-2-3 2m-5 4q3-2 6 0" },
  nostalgico: { motivo: "Recuerdos de Navidad", trazado: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l-4 3M8 2 5 4m11-2 3 2" },
  bohemio: { motivo: "Versos del Polo Norte", trazado: "M9 18V5l11-2v13M9 8l11-2M9 18a3 3 0 1 1-3-3c2 0 3 1 3 3Zm11-2a3 3 0 1 1-3-3c2 0 3 1 3 3Z" },
};

export function SelloPersonalidad({ personalidad, compacto=false }: { personalidad?: PersonalidadSanta; compacto?: boolean }) {
  const id=esPersonalidadSanta(personalidad) ? personalidad : "clasico";
  const sello=SELLOS[id];
  return <span className={`personality-seal${compacto ? " is-small" : ""}`} data-personalidad={id}
    role="img" aria-label={`Sello de Santa ${nombrePersonalidadSanta(id)}: ${sello.motivo}`}>
    <span className="seal-origin" aria-hidden="true">Polo Norte</span>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={sello.trazado}/></svg>
    <span className="seal-caption" aria-hidden="true">{compacto ? "SC" : sello.motivo}</span>
  </span>;
}
