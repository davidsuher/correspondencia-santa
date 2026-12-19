// Solo para interpretación interna: nunca sustituye la carta enviada o almacenada.
const equivalencias: Record<string,string> = {
 ola:"hola", kiero:"quiero", kieres:"quieres", kiere:"quiere", keria:"quería",
 ke:"que", q:"que", k:"que", aga:"haga", agas:"hagas", yega:"llega", yegar:"llegar",
 grasias:"gracias", grasia:"gracias", muxo:"mucho", muxas:"muchas", xq:"porque", pq:"porque",
 porfa:"por favor", xfa:"por favor", tb:"también", tmb:"también", oi:"hoy", abia:"había",
 aser:"hacer", acer:"hacer", azer:"hacer"
};
export function interpretarCarta(texto: string): string {
 return texto.replace(/[\p{L}]+/gu,palabra=>Object.hasOwn(equivalencias,palabra.toLocaleLowerCase("es")) ? equivalencias[palabra.toLocaleLowerCase("es")] : palabra);
}
