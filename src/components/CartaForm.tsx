"use client";

import { AVISO_PRIVACIDAD } from "@/lib/privacidad-cartas";
import { FormEvent, useRef } from "react";
import { MAX_CARTA_LENGTH, MAX_CIUDAD_LENGTH, MAX_NOMBRE_LENGTH } from "@/lib/santa";

import { PERSONALIDADES_SANTA, type PersonalidadSanta } from "@/lib/santa-personalidades";

interface SugerenciaRapida {
  etiqueta: string;
  texto: string;
}

const SUGERENCIAS_RAPIDAS: SugerenciaRapida[] = [
  {
    etiqueta: "Paz y alegría familiar",
    texto:
      "Querido Santa, este año quiero pedir mucha salud, paz y alegría para compartir en familia durante estas fiestas.",
  },
  {
    etiqueta: "Saludo a los elfos y Rodolfo",
    texto:
      "¡Hola Santa! ¿Cómo se preparan los elfos y Rodolfo en el taller? Les mando un abrazo enorme por todo su esfuerzo.",
  },
  {
    etiqueta: "Agradecimiento de fin de año",
    texto:
      "Querido Santa, hoy quiero agradecer por todo lo bueno de este año, por las personas que me rodean y por la ilusión de la Navidad.",
  },
  {
    etiqueta: "Mi deseo especial",
    texto:
      "Querido Santa, mi mayor deseo para esta Nochebuena es que la magia y la esperanza iluminen cada hogar de mi ciudad.",
  },
];

interface CartaFormProps {
  personalidad: PersonalidadSanta;
  onPersonalidadChange: (valor: PersonalidadSanta) => void;
  nombre: string;
  ciudad: string;
  carta: string;
  enviando: boolean;
  publicar: boolean;
  onPublicarChange: (valor: boolean) => void;
  error: string | null;
  respuestaLista: boolean;
  onNombreChange: (valor: string) => void;
  onCiudadChange: (valor: string) => void;
  onCartaChange: (valor: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function CartaForm({
  personalidad,
  onPersonalidadChange,
  nombre,
  ciudad,
  carta,
  enviando, publicar, onPublicarChange,
  error,
  respuestaLista,
  onNombreChange,
  onCiudadChange,
  onCartaChange,
  onSubmit,
}: CartaFormProps) {
  const cartaInputRef = useRef<HTMLTextAreaElement>(null);
  const caracteresRestantes = MAX_CARTA_LENGTH - carta.length;
  const cercaDelLimite = caracteresRestantes <= 60;

  function aplicarSugerencia(textoSugerencia: string) {
    const base = carta.trim();
    const esOtraSugerencia = SUGERENCIAS_RAPIDAS.some(
      (item) => item.texto === base
    );

    if (!base || esOtraSugerencia) {
      onCartaChange(textoSugerencia.slice(0, MAX_CARTA_LENGTH));
    } else {
      const combinado = `${base} ${textoSugerencia}`;
      onCartaChange(combinado.slice(0, MAX_CARTA_LENGTH));
    }

    cartaInputRef.current?.focus();
  }

  return (
    <section
      aria-labelledby="titulo-formulario"
      className="letter-form papel-carta relative overflow-hidden rounded-3xl border border-[var(--dorado-antiguo)]/55 p-6 shadow-[0_18px_45px_-22px_rgba(35,21,16,0.42)] ring-1 ring-[var(--rojo-navidad)]/10 sm:p-8"
    >
      <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#cfb993] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--verde-bosque)]/25 bg-[var(--verde-bosque)]/10 px-3 py-1 text-xs font-semibold tracking-wide text-[var(--verde-bosque)] uppercase">
            <span aria-hidden="true" className="text-[#75510e]">✦</span> Estafeta del Polo Norte
          </span>
          <h2
            id="titulo-formulario"
            className="mt-2.5 font-serif text-2xl font-bold tracking-tight text-[var(--texto-papel)] sm:text-3xl"
          >
            Escribe tu carta a Santa
          </h2>
          <p className="mt-1 text-sm text-[#4f382d]">
            Cuéntale a Santa tus sueños, deseos y momentos especiales. Sus elfos se encargarán de llevarle tu mensaje.
          </p>
        </div>
        <div
          aria-hidden="true"
          className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--dorado-antiguo)]/65 bg-[var(--marfil)] text-[var(--rojo-navidad)] shadow-sm sm:flex"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-6 w-6"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5v9A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5v-9Z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m4 7 8 6 8-6"
            />
          </svg>
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="campo-nombre"
              className="mb-1.5 block text-sm font-semibold text-[var(--texto-papel)]"
            >
              Tu nombre
            </label>
            <input
              id="campo-nombre"
              name="nombre"
              autoComplete="given-name"
              type="text"
              required
              maxLength={MAX_NOMBRE_LENGTH}
              value={nombre}
              disabled={enviando}
              onChange={(e) => onNombreChange(e.target.value)}
              placeholder="Ej. Sofía Ramírez"
              className="w-full rounded-xl border border-[#bfa376] bg-[var(--marfil)] px-4 py-2.5 text-base text-[var(--texto-papel)] placeholder:text-[#6e5445] transition focus:border-[var(--rojo-navidad)] focus:bg-[#fffaf0] focus:ring-2 focus:ring-[var(--rojo-navidad)]/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="campo-ciudad"
              className="mb-1.5 block text-sm font-semibold text-[var(--texto-papel)]"
            >
              Tu ciudad
            </label>
            <input
              id="campo-ciudad"
              name="ciudad"
              autoComplete="address-level2"
              type="text"
              required
              maxLength={MAX_CIUDAD_LENGTH}
              value={ciudad}
              disabled={enviando}
              onChange={(e) => onCiudadChange(e.target.value)}
              placeholder="Ej. Guadalajara"
              className="w-full rounded-xl border border-[#bfa376] bg-[var(--marfil)] px-4 py-2.5 text-base text-[var(--texto-papel)] placeholder:text-[#6e5445] transition focus:border-[var(--rojo-navidad)] focus:bg-[#fffaf0] focus:ring-2 focus:ring-[var(--rojo-navidad)]/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </div>

        <fieldset className="personality-field" disabled={enviando} aria-describedby="ayuda-personalidad">
          <legend className="mb-2 block text-sm font-semibold text-[var(--texto-papel)]">¿Cómo quieres que sea tu Santa?</legend>
          <div className="personality-grid">
            {PERSONALIDADES_SANTA.map((opcion, indice) => (
              <label key={opcion.id} className="personality-option">
                <input type="radio" name="personalidad" value={opcion.id}
                  checked={personalidad === opcion.id}
                  onChange={() => onPersonalidadChange(opcion.id)} />
                <span className="personality-card">
                  <span aria-hidden="true" className={`personality-art personality-art-${indice}`} />
                  <span className="personality-name">{opcion.nombre}</span>
                  <span className="personality-check" aria-hidden="true">{personalidad === opcion.id ? "✓" : "○"}</span>
                </span>
              </label>
            ))}
          </div>
          <p id="ayuda-personalidad" className="personality-description" aria-live="polite">
            {PERSONALIDADES_SANTA.find((opcion) => opcion.id === personalidad)?.descripcion}
          </p>
        </fieldset>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-2">
            <label
              htmlFor="campo-carta"
              className="block text-sm font-semibold text-[var(--texto-papel)]"
            >
              Tu carta para Santa
            </label>
            <span
              aria-live="polite"
              className={`text-xs font-medium tabular-nums ${
                cercaDelLimite ? "text-[var(--rojo-navidad)]" : "text-[#4f382d]"
              }`}
            >
              {carta.length} / {MAX_CARTA_LENGTH} caracteres
            </span>
          </div>

          <textarea
            ref={cartaInputRef}
            id="campo-carta"
            name="carta"
            required
            rows={5}
            maxLength={MAX_CARTA_LENGTH}
            value={carta}
            disabled={enviando}
            onChange={(e) => onCartaChange(e.target.value.slice(0, MAX_CARTA_LENGTH))}
            placeholder="Querido Santa, este año me gustaría contarte..."
            className="w-full resize-y rounded-xl border border-[#bfa376] bg-[var(--marfil)] px-4 py-3 text-base leading-relaxed text-[var(--texto-papel)] placeholder:text-[#6e5445] transition focus:border-[var(--rojo-navidad)] focus:bg-[#fffaf0] focus:ring-2 focus:ring-[var(--rojo-navidad)]/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />

          <div className="mt-3">
            <p className="mb-2 text-xs font-semibold tracking-wide text-[#4f382d] uppercase">
              Sugerencias rápidas
            </p>
            <div className="quick-suggestions flex flex-wrap gap-2">
              {SUGERENCIAS_RAPIDAS.map((sugerencia, indice) => (
                <button
                  key={sugerencia.etiqueta}
                  type="button"
                  disabled={enviando}
                  onClick={() => aplicarSugerencia(sugerencia.texto)}
                  className="cursor-pointer rounded-full border border-[var(--dorado-antiguo)]/60 bg-[var(--marfil)] px-3 py-1.5 text-xs font-medium text-[var(--texto-papel)] transition hover:border-[var(--verde-bosque)] hover:bg-[var(--verde-bosque)] hover:text-[var(--marfil)] focus-visible:ring-2 focus-visible:ring-[var(--verde-bosque)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span aria-hidden="true">{["♡", "❄", "✦", "☆"][indice]}</span> {sugerencia.etiqueta}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="privacy-consent">
          <p id="aviso-privacidad">{AVISO_PRIVACIDAD}</p>
          <label htmlFor="publicar-carta"><input id="publicar-carta" name="publicar" type="checkbox" checked={publicar} disabled={enviando} onChange={e=>onPublicarChange(e.target.checked)} aria-describedby="aviso-privacidad" /><span>Quiero que mi carta sea pública.</span></label>
          <small>No incluyas domicilios, teléfonos, correos ni datos sensibles tuyos o de otras personas. Si no pasa la revisión, se mantendrá privada.</small>
        </div>
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--rojo-navidad)]/40 bg-[var(--rojo-navidad)]/10 px-4 py-3 text-sm font-semibold text-[#68101e]"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[var(--dorado-antiguo)]/70 bg-[var(--rojo-navidad)] px-6 py-3.5 text-base font-semibold text-[var(--marfil)] shadow-md shadow-[var(--texto-papel)]/20 transition hover:bg-[#68101e] focus-visible:ring-2 focus-visible:ring-[var(--rojo-navidad)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5ebd6] focus-visible:outline-none disabled:cursor-wait disabled:opacity-75"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m22 2-7 20-4-9-9-4 20-7Z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" d="M22 2 11 13" />
          </svg>
          {enviando ? "Enviando al Polo Norte..." : "Enviar carta al Polo Norte"}
        </button>
        {respuestaLista && (
          <div className="response-shortcut" role="status">
            <p>¡Santa ya respondió tu carta!</p>
            <a href="#respuesta-santa" onClick={(event) => {
              event.preventDefault();
              const response = document.getElementById("respuesta-santa");
              response?.focus({ preventScroll: true });
              response?.scrollIntoView({ behavior: "auto", block: "start" });
            }}>Ver mi respuesta de Santa <span aria-hidden="true">↓</span></a>
          </div>
        )}
      </form>
    </section>
  );
}
