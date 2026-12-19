"use client";

import type { FiltroHistorial } from "@/lib/historial-cartas";
import { SelloPersonalidad } from "./SelloPersonalidad";
import { MagiaDeCarta } from "./MagiaDeCarta";
import { SobreAnimado } from "./SobreAnimado";
import { AccionesPostal } from "./AccionesPostal";
import { separarCuerpoPostal } from "@/lib/texto-postal";
import { PERSONALIDADES_SANTA, esPersonalidadSanta, nombrePersonalidadSanta } from "@/lib/santa-personalidades";
import type { CartaRegistro } from "@/lib/santa";

export type PestanaBuzon = "postal" | "recientes";

interface BuzonPostalProps {
  confirmacion: boolean;
  pestanaActiva: PestanaBuzon;
  enviando: boolean;
  cartaActual: CartaRegistro | null;
  cartasRecientes: CartaRegistro[];
  cargandoRecientes: boolean;
  errorRecientes: string | null;
  avisoGuardado: string | null;
  mensajePublicacion: string | null;
  onReintentarRecientes: () => void;
  onCambiarPestana: (pestana: PestanaBuzon) => void;
  onSeleccionarCarta: (carta: CartaRegistro) => void;
  busqueda: string;
  onBusquedaChange: (valor: string) => void;
  filtroPersonalidad: FiltroHistorial;
  onFiltroPersonalidadChange: (valor: FiltroHistorial) => void;
  onLimpiarFiltros: () => void;
  totalCartas: number;
  totalResultados: number;
  hayMas: boolean;
  cargandoMas: boolean;
  errorMas: string | null;
  onCargarMas: () => void;

}

function formatearFecha(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) {
    return "Hace un momento";
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(fecha);
}

export function BuzonPostal({
  confirmacion,
  pestanaActiva,
  enviando,
  cartaActual,
  cartasRecientes,
  cargandoRecientes,
  errorRecientes,
  avisoGuardado, mensajePublicacion,
  onReintentarRecientes,
  onCambiarPestana,
  onSeleccionarCarta,
  busqueda, onBusquedaChange, filtroPersonalidad, onFiltroPersonalidadChange,
  onLimpiarFiltros, totalCartas, totalResultados, hayMas, cargandoMas, errorMas, onCargarMas,
}: BuzonPostalProps) {
  const hayFiltros = !!busqueda.trim() || filtroPersonalidad !== "todas";
  return (
    <section
      aria-labelledby="titulo-buzon"
      className="mail-panel papel-carta flex h-full flex-col rounded-3xl border border-[var(--dorado-antiguo)]/55 p-6 shadow-[0_18px_45px_-22px_rgba(35,21,16,0.42)] ring-1 ring-[var(--verde-bosque)]/10 sm:p-8"
    >
      <div className="mb-6 flex flex-col gap-4 border-b border-[#cfb993] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rojo-navidad)]/25 bg-[var(--rojo-navidad)]/10 px-3 py-1 text-xs font-semibold tracking-wide text-[var(--rojo-navidad)] uppercase">
            <span aria-hidden="true" className="text-[#75510e]">❄</span> Buzón Postal Navideño
          </span>
          <h2
            id="titulo-buzon"
            className="mt-2 font-serif text-2xl font-bold tracking-tight text-[var(--texto-papel)]"
          >
            Correo del Polo Norte
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Vistas del buzón postal"
          className="inline-flex rounded-xl border border-[#bfa376] bg-[#eadbc0]/70 p-1"
        >
          <button
            role="tab"
            id="tab-postal" aria-controls="panel-postal" tabIndex={pestanaActiva === "postal" ? 0 : -1}
            onKeyDown={(e) => { if (["ArrowRight", "ArrowLeft", "End"].includes(e.key)) { e.preventDefault(); onCambiarPestana("recientes"); document.getElementById("tab-recientes")?.focus(); } }}
            type="button"
            aria-selected={pestanaActiva === "postal"}
            onClick={() => onCambiarPestana("postal")}
            className={`cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              pestanaActiva === "postal"
                ? "bg-[var(--verde-bosque)] text-[var(--marfil)] shadow-sm"
                : "text-[#3d2920] hover:text-[var(--texto-papel)]"
            }`}
          >
            ✉ Postal de Santa
          </button>
          <button
            role="tab"
            id="tab-recientes" aria-controls="panel-recientes" tabIndex={pestanaActiva === "recientes" ? 0 : -1}
            onKeyDown={(e) => { if (["ArrowRight", "ArrowLeft", "Home"].includes(e.key)) { e.preventDefault(); onCambiarPestana("postal"); document.getElementById("tab-postal")?.focus(); } }}
            type="button"
            aria-selected={pestanaActiva === "recientes"}
            onClick={() => onCambiarPestana("recientes")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              pestanaActiva === "recientes"
                ? "bg-[var(--verde-bosque)] text-[var(--marfil)] shadow-sm"
                : "text-[#3d2920] hover:text-[var(--texto-papel)]"
            }`}
          >
            <span>↺ Cartas recientes</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                pestanaActiva === "recientes"
                  ? "bg-[var(--dorado-antiguo)]/35 text-[var(--marfil)]"
                  : "bg-[#d6c19b] text-[var(--texto-papel)]"
              }`}
            >
              {totalCartas}
            </span>
          </button>
        </div>
      </div>

      {confirmacion && !enviando && <p role="status" className="delivery-success">✦ ¡Santa ya respondió tu carta!</p>}
      {mensajePublicacion && <p className="publication-status" role="status">{mensajePublicacion}</p>}
      {avisoGuardado && <p role="alert" className="storage-warning">{avisoGuardado}</p>}
      {pestanaActiva === "postal" ? (
        <div id="panel-postal" aria-labelledby="tab-postal" role="tabpanel" className="flex flex-1 flex-col">
          {enviando ? (
            <div className="postal-journey" role="status">
              <SobreAnimado estado="enviando" />
              <span className="journey-postmark">Rumbo al Polo Norte</span>
              <h3>Tu carta viaja con un poquito de magia</h3>
              <p>Los elfos están llevando tu sobre al escritorio de Santa. En cuanto responda, su postal aparecerá aquí.</p>
            </div>
          ) : cartaActual ? (
            <div key={cartaActual.id} className={confirmacion ? "postal-received" : undefined}>
              {confirmacion && <div className="arrival-envelope" aria-hidden="true"><SobreAnimado estado="recibido" /></div>}
              <AccionesPostal carta={cartaActual} />
              <div className="postal-sello-exterior" id="postal-imprimible">
              <article className="postal-sello">
                <div className="rounded-sm border-2 border-[var(--rojo-navidad)]/65 bg-[var(--marfil)] p-4 ring-1 ring-[var(--dorado-antiguo)]/70 ring-inset sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#cfb993] pb-4">
                    <div>
                      <p className="text-[11px] font-bold tracking-[0.2em] text-[var(--rojo-navidad)] uppercase">
                        Tarjeta Postal · Correo Polar
                      </p>
                      <h3 className="mt-1 font-hand text-2xl font-bold text-[var(--texto-papel)] sm:text-[26px]">
                        Para: {cartaActual.nombre}
                      </h3>
                      <p className="font-hand text-lg font-semibold text-[#4f382d]">
                        Destino: {cartaActual.ciudad}
                      </p>
                      <p className="personality-postmark">Santa · {nombrePersonalidadSanta(cartaActual.personalidad)}</p>
                      {cartaActual.esMuestra && <p className="sample-badge">{cartaActual.muestraAdaptada ? "Postal de muestra adaptada" : "Postal de muestra"}</p>}
                    </div>

                    <div className="relative flex items-center gap-2 pt-1">
                      <svg
                        viewBox="0 0 88 64"
                        aria-hidden="true"
                        className="hidden h-14 w-20 text-[#4f382d]/65 sm:block"
                        fill="none"
                      >
                        <circle
                          cx="30"
                          cy="32"
                          r="22"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeDasharray="3 2"
                        />
                        <circle
                          cx="30"
                          cy="32"
                          r="16"
                          stroke="currentColor"
                          strokeWidth="1"
                        />
                        <text
                          x="30"
                          y="29"
                          textAnchor="middle"
                          fill="currentColor"
                          fontSize="5.5"
                          fontWeight="700"
                          letterSpacing="0.8"
                        >
                          POLO NORTE
                        </text>
                        <text
                          x="30"
                          y="38"
                          textAnchor="middle"
                          fill="currentColor"
                          fontSize="5.5"
                          fontWeight="700"
                        >
                          24 DIC
                        </text>
                        <path
                          d="M52 20c8-3 14 3 22 0M52 30c8-3 14 3 22 0M52 40c8-3 14 3 22 0"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                      </svg>

                      <SelloPersonalidad personalidad={cartaActual.personalidad} />
                    </div>
                  </div>

                  <div className="mt-5 font-hand text-[21px] leading-[1.6] whitespace-pre-line text-[var(--texto-papel)] sm:text-[23px]">
                    {separarCuerpoPostal(cartaActual.respuesta)}
                  </div>

                  <MagiaDeCarta magia={cartaActual.magiaCarta} />

                  <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#cfb993]/80 pt-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--dorado-antiguo)] bg-[var(--rojo-navidad)] font-serif text-xs font-bold tracking-wider text-[var(--marfil)] shadow-sm"
                      >
                        SC
                      </span>
                      <span className="text-[11px] font-semibold tracking-wide text-[#4f382d] uppercase">
                        Sello Oficial · Taller de Navidad
                      </span>
                    </div>

                    <div className="text-right">
                      <p className="font-hand text-[26px] leading-none font-bold text-[var(--rojo-navidad)] sm:text-[30px]">
                        Santa Claus, Polo Norte
                      </p>
                      <div
                        aria-hidden="true"
                        className="mt-1 ml-auto h-0.5 w-36 bg-gradient-to-r from-transparent via-[var(--dorado-antiguo)] to-[var(--rojo-navidad)]"
                      />
                    </div>
                  </div>

                  {cartaActual.carta.trim() && <div className="mt-5 rounded-lg border border-[#cfb993] bg-[#f5ebd6]/80 px-4 py-3">
                    <p className="text-[11px] font-semibold tracking-wide text-[#4f382d] uppercase">
                      {cartaActual.esMuestra ? "Carta de muestra" : "Tu carta enviada"} ({formatearFecha(cartaActual.fechaCreacion)})
                    </p>
                    <p className="mt-1 text-sm italic text-[var(--texto-papel)]">
                      &ldquo;{cartaActual.carta}&rdquo;
                    </p>
                  </div>}
                </div>
              </article>
              </div>
            </div>
          ) : (
            <div className="postal-invitation">
              <div className="waiting-envelope" aria-hidden="true" />
              <p className="invitation-kicker">Una carta, un poquito de magia</p>
              <h3 className="font-serif">Una respuesta especial te espera</h3>
              <p className="invitation-description">
                Escribe a Santa y recibe una carta con tu nombre,
                enviada con cariño desde el Polo Norte.
              </p>
              <span className="invitation-route" aria-hidden="true">✦ POLO NORTE · CORREO MÁGICO ✦</span>
            </div>
          )}
        </div>
      ) : (
        <div id="panel-recientes" aria-labelledby="tab-recientes" role="tabpanel" className="flex flex-1 flex-col">
            <div className="history-tools" role="search" aria-label="Buscar en todo el historial">
              <div className="history-search-field">
                <label htmlFor="buscar-cartas">Buscar por nombre o ciudad</label>
                <input id="buscar-cartas" type="search" value={busqueda} maxLength={100}
                  onChange={e=>onBusquedaChange(e.target.value)} placeholder="Ej. Luz o Puebla" aria-controls="lista-cartas-recientes" />
              </div>
              <div className="history-filter-field">
                <label htmlFor="filtrar-personalidad">Personalidad de Santa</label>
                <select id="filtrar-personalidad" value={filtroPersonalidad} aria-controls="lista-cartas-recientes"
                  onChange={e=>{ const valor=e.target.value; if(valor === "todas" || esPersonalidadSanta(valor)) onFiltroPersonalidadChange(valor); }}>
                  <option value="todas">Todas las personalidades</option>
                  {PERSONALIDADES_SANTA.map(p=><option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
              <div className="history-results-bar">
                <p role="status">{cargandoRecientes ? "Buscando en todo el historial…" : errorRecientes ? "Consulta no disponible" : `${cartasRecientes.length} de ${totalResultados} ${totalResultados === 1 ? "carta" : "cartas"}`}</p>
                {hayFiltros && <button type="button" onClick={onLimpiarFiltros}>Limpiar filtros</button>}
              </div>
              <p className="history-scope">Busca entre las cartas públicas autorizadas y las postales de muestra.</p>
            </div>
            {errorRecientes ? <div className="history-error" role="alert"><p>{errorRecientes}</p><button type="button" onClick={onReintentarRecientes}>Reintentar cargar historial</button></div>
              : cargandoRecientes ? <p className="history-loading" role="status">Consultando las cartas guardadas…</p>
              : cartasRecientes.length === 0 ? <div className="history-no-results"><span aria-hidden="true">✉</span>
                <h3>{hayFiltros ? "No encontramos postales con esos datos" : "Aún no hay cartas públicas en el buzón"}</h3>
                <p>{hayFiltros ? "Prueba otro nombre, ciudad o personalidad." : "Puedes recibir tu respuesta en privado o elegir compartir una carta."}</p>
                {hayFiltros && <button type="button" onClick={onLimpiarFiltros}>Ver todas las cartas</button>}
              </div> : null}
            <ul id="lista-cartas-recientes" className="recent-postcards" aria-label="Historial de cartas del Polo Norte" aria-busy={cargandoRecientes || cargandoMas}>
              {cartasRecientes.map((item) => {
                const seleccionada = cartaActual?.id === item.id;
                const fechaValida = !Number.isNaN(new Date(item.fechaCreacion).getTime());
                return (
                  <li key={item.id} data-personalidad={item.personalidad ?? "clasico"} className={`recent-postcard${seleccionada ? " is-selected" : ""}`}>
                    <article aria-labelledby={`reciente-${item.id}`}>
                      <div className="recent-postcard-top">
                        <span className="recent-postcard-kicker">Correo del Polo Norte</span>
                        <SelloPersonalidad personalidad={item.personalidad} compacto />
                      </div>
                      <p className="recent-postcard-to">Una postal para</p>
                      <h3 id={`reciente-${item.id}`} className="recent-postcard-name">{item.nombre}</h3>
                      <p className="recent-postcard-city">Desde {item.ciudad}</p>
                      <div className="recent-postcard-meta">
                        <time dateTime={fechaValida ? item.fechaCreacion : undefined}>{formatearFecha(item.fechaCreacion)}</time>
                        <span className="recent-postcard-personality">Santa · {nombrePersonalidadSanta(item.personalidad)}</span>
                        {item.esMuestra && <span className="sample-badge">{item.muestraAdaptada ? "Muestra adaptada" : "Muestra"}</span>}
                      </div>
                      <p className="recent-postcard-excerpt">
                        {item.carta.trim() ? `“${item.carta}”` : "Carta original no disponible en este registro."}
                      </p>
                      <MagiaDeCarta magia={item.magiaCarta} compacta />
                      <div className="recent-postcard-footer">

                        <button type="button" onClick={() => onSeleccionarCarta(item)}
                          aria-label={`Ver postal de Santa para ${item.nombre}, ${formatearFecha(item.fechaCreacion)}`}
                          aria-current={seleccionada ? "true" : undefined}>
                          {seleccionada ? "Volver a mi postal" : "Abrir postal"} <span aria-hidden="true">→</span>
                        </button>
                      </div>
                      {seleccionada && <span className="recent-postcard-selected">✓ Postal seleccionada</span>}
                    </article>
                  </li>
                );
              })}
            </ul>
            {errorMas && <p className="history-page-error" role="alert">{errorMas}</p>}
            {hayMas && <div className="history-pagination"><button type="button" disabled={cargandoMas} onClick={onCargarMas} aria-controls="lista-cartas-recientes">{cargandoMas ? "Cargando más cartas…" : errorMas ? "Reintentar cargar más" : "Cargar más"}</button></div>}
            {!cargandoRecientes && !errorRecientes && !hayMas && cartasRecientes.length>0 && <p className="history-end">Has visto todas las cartas{hayFiltros ? " que coinciden con tu búsqueda" : " del buzón"}.</p>}
        </div>
      )}
    </section>
  );
}



