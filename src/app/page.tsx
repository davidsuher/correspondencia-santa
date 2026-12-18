"use client";

import { FormEvent, useEffect, useState } from "react";
import { BuzonPostal, type PestanaBuzon } from "@/components/BuzonPostal";
import { CartaForm } from "@/components/CartaForm";
import { MAX_CARTA_LENGTH, type CartaRegistro } from "@/lib/santa";

import { PERSONALIDAD_PREDETERMINADA, type PersonalidadSanta } from "@/lib/santa-personalidades";

export default function HomePage() {
  const [efectos, setEfectos] = useState(true);
  const [confirmacion, setConfirmacion] = useState(false);
  const [personalidad, setPersonalidad] = useState<PersonalidadSanta>(PERSONALIDAD_PREDETERMINADA);
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pestanaActiva, setPestanaActiva] = useState<PestanaBuzon>("postal");
  const [cartaActual, setCartaActual] = useState<CartaRegistro | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRegistro[]>([]);
  const [errorRecientes, setErrorRecientes] = useState<string | null>(null);
  const [versionRecientes, setVersionRecientes] = useState(0);
  const [avisoGuardado, setAvisoGuardado] = useState<string | null>(null);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  useEffect(() => {
    let cancelado = false;

    async function obtenerRecientes() {
      try {
        const response = await fetch("/api/cartas", { cache: "no-store" });
        if (!response.ok) throw new Error("No se pudo consultar el historial.");
        const data = (await response.json()) as { cartas?: CartaRegistro[] };
        if (!Array.isArray(data.cartas)) throw new Error("Historial inválido.");
        if (!cancelado) {
          setCartasRecientes(data.cartas);
          setErrorRecientes(null);
        }
      } catch {
        if (!cancelado) setErrorRecientes("No pudimos cargar las cartas recientes. Intenta de nuevo.");
      } finally {
        if (!cancelado) {
          setCargandoRecientes(false);
        }
      }
    }

    void obtenerRecientes();

    return () => {
      cancelado = true;
    };
  }, [versionRecientes]);

  useEffect(() => {
    if ((!confirmacion && !enviando) || !window.matchMedia("(max-width: 1023px)").matches) return;
    const response = document.getElementById("respuesta-santa");
    if (!response) return;

    // Wait for the committed letter and for the virtual keyboard to finish closing.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    let frame = 0;
    let settleTimer: ReturnType<typeof setTimeout>;
    const revealResponse = () => {
      response.focus({ preventScroll: true });
      window.scrollTo({ top: Math.max(0, window.scrollY + response.getBoundingClientRect().top - 20), behavior: "auto" });
    };
    const afterViewportSettles = () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(revealResponse, 180);
    };
    const viewport = window.visualViewport;
    viewport?.addEventListener("resize", afterViewportSettles);
    frame = requestAnimationFrame(() => { frame = requestAnimationFrame(afterViewportSettles); });
    // Do not keep moving the visitor when they later resize or rotate the device.
    const stopListening = setTimeout(() => viewport?.removeEventListener("resize", afterViewportSettles), 1200);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settleTimer);
      clearTimeout(stopListening);
      viewport?.removeEventListener("resize", afterViewportSettles);
    };
  }, [confirmacion, enviando]);

  async function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setConfirmacion(false);
    setAvisoGuardado(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(
        `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`
      );
      return;
    }

    setEnviando(true);
    setPestanaActiva("postal");

    try {
      const [response] = await Promise.all([
        fetch("/api/carta", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: nombreLimpio,
            ciudad: ciudadLimpia,
            carta: cartaLimpia,
            personalidad,
          }),
        }),
        new Promise((resolve) => setTimeout(resolve, 550)),
      ]);

      const payload = (await response.json()) as {
        carta?: CartaRegistro;
        error?: string;
        persistida?: boolean;
        aviso?: string;
      };

      if (!response.ok || !payload.carta) {
        setError(
          payload.error ?? "Los elfos tuvieron un contratiempo. Intenta de nuevo."
        );
        return;
      }

      setConfirmacion(true);
      setCartaActual(payload.carta);
      setAvisoGuardado(payload.aviso ?? null);
      if (payload.persistida !== false) setCartasRecientes((previas) => [
        payload.carta!,
        ...previas.filter((item) => item.id !== payload.carta!.id),
      ]);
      setCarta("");
    } catch {
      setError(
        "No fue posible conectar con el Polo Norte. Revisa tu conexión e inténtalo otra vez."
      );
    } finally {
      setEnviando(false);
    }
  }

  function manejarSeleccionCarta(seleccionada: CartaRegistro) {
    setConfirmacion(false);
    setAvisoGuardado(null);
    setCartaActual(seleccionada);
    setPestanaActiva("postal");
  }

  return (
    <div className="christmas-app" data-effects={efectos}>
      <div className="winter-backdrop" aria-hidden="true" />
      <div className="snowfall" aria-hidden="true">{Array.from({length: 22}, (_, i) => <i key={i} style={{left: ((i * 47) % 100) + "%", animationDelay: -(i % 13) + "s", animationDuration: (14 + i % 9) + "s"}} />)}</div>
      <header className="postal-header">
        <div className="garland garland-left" aria-hidden="true">✦ ● ✧ ● ✦</div>
        <div className="garland garland-right" aria-hidden="true">✦ ● ✧ ● ✦</div>
        <a className="skip-link" href="#contenido">Ir a escribir mi carta</a>
        <div className="header-inner">
          <div className="official-emblem" aria-hidden="true">✉<small>POLO NORTE</small></div>
          <div className="header-title"><p className="eyebrow">Oficina Postal Oficial · Polo Norte</p>
          <h1>La Correspondencia de Santa</h1>
          <p className="header-motto">La magia de la Navidad comienza con una carta.</p></div>
          <div className="header-controls"><span className="mailbox-status"><span aria-hidden="true">●</span> Buzón mágico abierto</span>
          <button type="button" className="effects-toggle" aria-pressed={efectos} onClick={() => setEfectos(!efectos)}>❄ Efectos ambientales: {efectos ? "activados" : "desactivados"}</button></div>
        </div>
      </header>
      <div className="polar-panorama" aria-hidden="true" />
      <main id="contenido" className="postal-main mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="postal-layout">
            <CartaForm
              personalidad={personalidad}
              onPersonalidadChange={setPersonalidad}
              nombre={nombre}
              ciudad={ciudad}
              carta={carta}
              enviando={enviando}
              error={error}
              respuestaLista={confirmacion && !enviando}
              onNombreChange={setNombre}
              onCiudadChange={setCiudad}
              onCartaChange={setCarta}
              onSubmit={manejarEnvio}
            />
          <div className="response-column" id="respuesta-santa" tabIndex={-1} aria-label="Respuesta del Polo Norte">
            <BuzonPostal
              confirmacion={confirmacion}
              pestanaActiva={pestanaActiva}
              enviando={enviando}
              cartaActual={cartaActual}
              cartasRecientes={cartasRecientes}
              cargandoRecientes={cargandoRecientes}
              errorRecientes={errorRecientes}
              avisoGuardado={avisoGuardado}
              onReintentarRecientes={() => { setCargandoRecientes(true); setVersionRecientes((v) => v + 1); }}
              onCambiarPestana={setPestanaActiva}
              onSeleccionarCarta={manejarSeleccionCarta}
            />
          </div>
            <section className="magic-mailbox" aria-labelledby="magic-title"><div className="mailbox-art" aria-hidden="true"><span>✉</span></div><div><p className="eyebrow">Correo expreso de Navidad</p><h2 id="magic-title">El buzón mágico</h2><p>Los elfos del Polo Norte están preparando la Navidad.</p><p className="mailbox-note">Cada carta lleva consigo un poquito de magia.</p></div></section>
        </div>
      </main>
      <footer className="postal-footer"><span aria-hidden="true">✦ ─── ✉ ─── ✦</span><p>Desde el Polo Norte, con amor y magia navideña</p><small>Oficina Postal de Santa Claus</small></footer>
    </div>
  );
}

