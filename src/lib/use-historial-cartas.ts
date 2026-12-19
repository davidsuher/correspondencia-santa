"use client";
import { useEffect, useRef, useState } from "react";
import { leerPaginaCartas, normalizarBusqueda, urlHistorial, type FiltroHistorial, type PaginaCartas } from "./historial-cartas";

interface Resultado extends PaginaCartas { clave: string; error: string | null; errorMas: string | null; cargandoMas: boolean; }
const vacio: Resultado={cartas:[],total:0,totalPublicas:0,hayMas:false,siguienteCursor:null,clave:"",error:null,errorMas:null,cargandoMas:false};
export function useHistorialCartas() {
  const [busqueda,setBusqueda]=useState("");
  const [filtroPersonalidad,setFiltroPersonalidad]=useState<FiltroHistorial>("todas");
  const [version,setVersion]=useState(0);
  const [resultado,setResultado]=useState<Resultado>(vacio);
  const cargaMas=useRef<AbortController | null>(null);
  const q=normalizarBusqueda(busqueda);
  const clave=JSON.stringify([q,filtroPersonalidad,version]);
  useEffect(()=>{
    const controller=new AbortController();
    const clavePeticion=JSON.stringify([q,filtroPersonalidad,version]);
    const timer=setTimeout(async()=>{
      try {
        const response=await fetch(urlHistorial(q,filtroPersonalidad),{cache:"no-store",signal:controller.signal});
        if(!response.ok) throw new Error("Consulta fallida");
        const pagina=leerPaginaCartas(await response.json());
        if(!controller.signal.aborted) setResultado({...pagina,clave:clavePeticion,error:null,errorMas:null,cargandoMas:false});
      } catch {
        if(!controller.signal.aborted) setResultado(prev=>({...vacio,totalPublicas:prev.totalPublicas,clave:clavePeticion,error:"No pudimos consultar las cartas. Intenta de nuevo."}));
      }
    },300);
    return ()=>{clearTimeout(timer);controller.abort();cargaMas.current?.abort();cargaMas.current=null;};
  },[q,filtroPersonalidad,version]);

  async function cargarMas() {
    if(resultado.clave!==clave || !resultado.siguienteCursor || cargaMas.current) return;
    const controller=new AbortController();cargaMas.current=controller;
    setResultado(prev=>prev.clave===clave ? {...prev,cargandoMas:true,errorMas:null} : prev);
    try {
      const response=await fetch(urlHistorial(q,filtroPersonalidad,resultado.siguienteCursor),{cache:"no-store",signal:controller.signal});
      if(!response.ok) throw new Error("Página fallida");
      const pagina=leerPaginaCartas(await response.json());
      if(!controller.signal.aborted) setResultado(prev=>prev.clave!==clave ? prev : {
        ...prev,...pagina,cartas:[...prev.cartas,...pagina.cartas.filter(c=>!prev.cartas.some(p=>p.id===c.id))],cargandoMas:false,errorMas:null,
      });
    } catch {
      if(!controller.signal.aborted) setResultado(prev=>prev.clave!==clave ? prev : {...prev,cargandoMas:false,errorMas:"No pudimos cargar más cartas. Puedes reintentar sin perder las que ya ves."});
    } finally {if(cargaMas.current===controller)cargaMas.current=null;}
  }
  const actual=resultado.clave===clave;
  return {
    busqueda,setBusqueda,filtroPersonalidad,setFiltroPersonalidad,
    cartasRecientes:actual ? resultado.cartas : [],totalCartas:resultado.totalPublicas,totalResultados:actual ? resultado.total : 0,
    cargandoRecientes:!actual,errorRecientes:actual ? resultado.error : null,
    cargandoMas:actual && resultado.cargandoMas,errorMas:actual ? resultado.errorMas : null,hayMas:actual && resultado.hayMas,
    cargarMas,refrescar:()=>setVersion(v=>v+1),limpiarFiltros:()=>{setBusqueda("");setFiltroPersonalidad("todas");},
  };
}
