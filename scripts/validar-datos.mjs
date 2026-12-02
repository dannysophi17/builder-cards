#!/usr/bin/env node
/*
 * Revisa que js/data.js sea coherente antes de publicar:
 *   - todas las cartas de los retos y del caos existen en SERVICES
 *   - cada categoría tiene color e ícono
 *   - cada problema de caos se puede arreglar con su pila de rescate
 *   - los retos del mazo físico alcanzan al menos para 2 equipos
 *   - no hay títulos repetidos
 * Uso: node scripts/validar-datos.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ruta = fileURLToPath(new URL("../js/data.js", import.meta.url));
const contexto = { window: {} };
vm.runInNewContext(readFileSync(ruta, "utf8"), contexto);
const B = contexto.window.BCD;

const errores = [];
const avisos = [];
const existe = (k, donde) => {
  if (!B.SERVICES[k]) errores.push(`${donde}: la carta «${k}» no existe en SERVICES`);
};

for (const [k, [nombre, categoria, descripcion]] of Object.entries(B.SERVICES)) {
  if (!nombre || !descripcion) errores.push(`SERVICES.${k}: falta nombre o descripción`);
  if (!B.CATEGORIES[categoria]) errores.push(`SERVICES.${k}: la categoría «${categoria}» no existe`);
  if (!B.ICON[categoria]) errores.push(`SERVICES.${k}: la categoría «${categoria}» no tiene ícono`);
}
for (const k of Object.keys(B.INVENTORY)) existe(k, "INVENTORY");

const titulos = new Set();
const revisarRetos = (lista, niveles, nombreLista) => {
  for (const r of lista) {
    const donde = `${nombreLista} «${r.t}»`;
    for (const campo of ["l", "t", "s", "r", "b", "w", "x"]) {
      if (r[campo] == null) errores.push(`${donde}: falta el campo «${campo}»`);
    }
    if (!niveles.includes(r.l)) errores.push(`${donde}: nivel ${r.l} no válido`);
    if (titulos.has(r.t)) errores.push(`${donde}: título repetido`);
    titulos.add(r.t);
    [...(r.r || []), ...(r.b || []), ...(r.x || [])].forEach((k) => existe(k, donde));
    if ((r.x || []).some((k) => r.r.includes(k)))
      errores.push(`${donde}: una trampa también está en la solución`);
  }
};
revisarRetos(B.RETOS, [1, 2, 3], "RETOS");
revisarRetos(B.EXPERT_RETOS, [4], "EXPERT_RETOS");

for (const r of B.RETOS) {
  if (r.m < 2) avisos.push(`RETOS «${r.t}»: con tus cartas solo alcanza para ${r.m} equipo(s)`);
}

const revisarCaos = (caos, rescate, nombre) => {
  rescate.forEach((k) => existe(k, nombre + " (rescate)"));
  for (const [problema, arreglos] of caos) {
    arreglos.forEach((k) => existe(k, `${nombre} «${problema}»`));
    if (!arreglos.some((k) => rescate.includes(k))) {
      errores.push(`${nombre} «${problema}»: ninguna carta de la pila de rescate lo arregla`);
    }
  }
};
revisarCaos(B.CHAOS, B.RESCUE, "CHAOS");
revisarCaos(B.EXPERT_CHAOS, B.EXPERT_RESCUE, "EXPERT_CHAOS");

avisos.forEach((a) => console.warn("Aviso: " + a));
if (errores.length) {
  errores.forEach((e) => console.error("Error: " + e));
  console.error(`\n${errores.length} error(es) en js/data.js`);
  process.exit(1);
}
console.log(
  `js/data.js está bien: ${Object.keys(B.SERVICES).length} cartas, ${B.RETOS.length} retos, ` +
    `${B.EXPERT_RETOS.length} retos expertos y ${B.CHAOS.length + B.EXPERT_CHAOS.length} cartas de caos.`,
);
