interface SobreAnimadoProps { estado: "enviando" | "recibido"; }

export function SobreAnimado({ estado }: SobreAnimadoProps) {
  return <div className={`animated-envelope envelope-${estado}`} aria-hidden="true">
    <div className="envelope-letter"><span>Desde el Polo Norte,</span><strong>con todo mi cariño…</strong></div>
    <div className="envelope-pocket" />
    <div className="envelope-flap" />
    <span className="envelope-seal">SC</span>
  </div>;
}
