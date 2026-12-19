// Autorización administrativa explícita para estas muestras existentes.
// No representa consentimiento del remitente ni habilita futuras cartas.
export const AUTORIZACION_MUESTRAS = {
  "corte": "2026-12-19T02:44:27.126Z",
  "autorizacionAdministrador": "2026-12-19T07:16:15.929Z",
  "alcance": "33 cartas existentes: 31 originales revisadas y 2 versiones adaptadas",
  "version": "muestras-v1"
} as const;
export const VERSIONES_MUESTRAS: Readonly<Record<string,string>> = {
  "02d3fe3a-c58b-4868-99af-92c662096d7f": "1797610828:85306000",
  "04db64a6-2e69-4fdd-bc9b-db863bed3b44": "1797640945:110241000",
  "09e307b7-5d45-4219-84ef-a2d237f5d3d6": "1797640976:320425000",
  "0cdc5017-e837-41bd-9ace-844175cea2a1": "1797640868:571030000",
  "0e5c4991-18b2-427d-addd-05d1d4b3afeb": "1797641399:494032000",
  "225a3e8f-04ec-4325-9c4d-2cd58201a522": "1797613360:390332000",
  "32fbfa31-c547-4f89-830c-1419a20fc651": "1797640918:104049000",
  "36a23c93-df27-469a-b718-5fac992c4870": "1797612440:335238000",
  "38a2175a-990f-415e-ac10-bb9d08ccf32a": "1797636995:740517000",
  "588b4390-c9c2-40d0-9e5d-a258b29cd598": "1797641360:374588000",
  "742eeb64-a46f-430a-9aa7-274b1ffd6fc7": "1797641289:137002000",
  "7b7cd073-350b-4437-871b-c334602d5ce1": "1797641381:506372000",
  "806845a8-3388-41bb-b0f3-a70ca183e234": "1797641419:481729000",
  "8b7e704f-8563-4d72-adee-6d5e8e155639": "1797581590:983691000",
  "8e8db2a2-3adc-4ebd-a1ce-c151f9eca564": "1797641035:160470000",
  "911b5667-014f-4282-a11e-0c1f579a272c": "1797609274:479453000",
  "9krHmwMVvLu0kASZfLw5": "1797563613:298433000",
  "aab0e27b-3986-468b-b5cb-0628e8cecdc4": "1797581690:880910000",
  "b2a3f4d8-e29b-49d9-a617-836079e28a25": "1797612558:613834000",
  "b7420f02-fd05-4550-8eeb-dcc135e6b3ec": "1797640890:122587000",
  "bf02f0d8-27a4-4099-8d90-d2b49b728dc1": "1797581483:657676000",
  "bf495916-0484-44ef-b1f5-b97b3e8a0d6d": "1797640806:983913000",
  "ce3591c3-692f-4d8f-9eeb-1529813ee813": "1797640862:755037000",
  "cewt1gdUi24f1iGcBkMQ": "1797560636:881912000",
  "da5ff40a-8de9-4f74-a3a3-4abf641baf42": "1797611231:461885000",
  "e29685e6-c649-4027-bd0b-58536d012e68": "1797632759:158789000",
  "e951cc23-f349-44c9-a3ad-045e1d3ccfb0": "1797641005:369469000",
  "f1451454-6327-4749-84a4-a42048d03cb0": "1797613061:778284000",
  "f6bed50a-762e-424d-a80d-de5a5c29fb23": "1797641344:698219000",
  "m1dDcYfI4e2P5jD8xhJG": "1797561344:77758000",
  "u5om7TY8MdDohWyC4BMx": "1797563775:671579000",
  "672ba269-1d6f-4770-81ee-229ecb4f6b63": "1797641327:344037000",
  "82933dbc-d896-4122-abb6-4e666d20a1c9": "1797633036:748166000"
};
export const TEXTOS_ADAPTADOS: Readonly<Record<string,{carta:string;respuesta:string}>> = {
  "672ba269-1d6f-4770-81ee-229ecb4f6b63": {
    "carta": "Querido Santa, este año me gustaría compartir más momentos con mi abuela. Extraño sus cuentos y su risa. Mi deseo es que podamos celebrar la Navidad juntos en familia.",
    "respuesta": "Luna, compartir cuentos y risas con tu abuela es un deseo muy especial. Ojalá encuentren momentos para conversar, recordar sus historias favoritas y disfrutar de la compañía de la familia.\n\nTe envío un abrazo lleno de cariño.\n\nSanta Claus"
  },
  "82933dbc-d896-4122-abb6-4e666d20a1c9": {
    "carta": "Querido Santa, este año me gustaría compartir una bebida refrescante y una tarde alegre en familia.",
    "respuesta": "Una tarde alegre en familia suena a un buen plan, Vane. Que no falten una conversación divertida, algo refrescante para brindar y un rato agradable para compartir. Hasta yo dejaría de refunfuñar por unos minutos.\n\nCon cariño,\nSanta Claus"
  }
};

export const IDS_MUESTRAS = Object.keys(VERSIONES_MUESTRAS);
interface FechaVersion { seconds: number; nanoseconds: number; }
export function esMuestraAutorizada(id: string, fecha: FechaVersion | undefined, data: Record<string,unknown>): boolean {
  const estado=(data.publicacion as Record<string,unknown> | undefined)?.estado;
  if(estado === "retirada" || estado === "privada" || estado === "rechazada" || !fecha || !Object.prototype.hasOwnProperty.call(VERSIONES_MUESTRAS,id)) return false;
  return VERSIONES_MUESTRAS[id] === fecha.seconds+":"+fecha.nanoseconds;
}
export function datosDeMuestra(id: string, data: Record<string,unknown>): Record<string,unknown> {
  const texto=Object.prototype.hasOwnProperty.call(TEXTOS_ADAPTADOS,id) ? TEXTOS_ADAPTADOS[id] : undefined;
  return texto ? {...data,...texto,magiaCarta:undefined} : data;
}
