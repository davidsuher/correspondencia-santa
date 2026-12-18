import type { MagiaCarta } from "@/lib/magia-carta";

export function MagiaDeCarta({ magia, compacta = false }: { magia?: MagiaCarta; compacta?: boolean }) {
  if (!magia) return compacta ? null : <p className="letter-magic-unavailable">Esta postal no tiene una lectura de su magia guardada.</p>;
  return <section className={`letter-magic${compacta ? " is-compact" : ""}`} aria-label="La magia de tu carta">
    <h4><span aria-hidden="true">✦</span> La magia de tu carta</h4>
    <ul className="letter-magic-tags" aria-label="Lo que expresa el mensaje">{magia.etiquetas.map(e => <li key={e}>{e}</li>)}</ul>
    <p>{magia.explicacion}</p>
  </section>;
}
