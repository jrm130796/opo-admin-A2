import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sortear, repartoMayores, pesosReparto, puntuar, corregir, barajarOpciones, registrarUsadas,
  mulberry32 } from '../js/logica.js';

const leer = (r) => JSON.parse(readFileSync(new URL(r, import.meta.url), 'utf8'));
const temario = leer('../datos/temario.json');
const banco = leer('./fixtures/preguntas_sinteticas.json');
const provisional = { provisional: true };
const base = { preguntas: banco, temario, calibracion: provisional };

test('el reparto proporcional por restos mayores suma 100 (11/58, 6/58...)', () => {
  const { pesos, provisional: p } = pesosReparto(temario, provisional);
  assert.equal(p, true);
  const r = repartoMayores(pesos, 100);
  assert.equal(Object.values(r).reduce((a, b) => a + b, 0), 100);
  assert.deepEqual(r, { I: 19, II: 10, III: 17, IV: 23, V: 17, VI: 14 });
});

test('sin calibración o con datos que faltan se usa el reparto provisional', () => {
  assert.equal(pesosReparto(temario, null).provisional, true);
  assert.equal(pesosReparto(temario, { provisional: false, preguntas_por_bloque: { I: 1 } }).provisional, true);
  const d = pesosReparto(temario, { provisional: false, preguntas_por_bloque: { I: 20, II: 10, III: 15, IV: 25, V: 15, VI: 15 } });
  assert.equal(d.provisional, false);
  assert.equal(d.pesos.IV, 25);
});

test('el sorteo respeta el reparto, suma 100 + 5 y no duplica', () => {
  const s = sortear({ ...base, rng: mulberry32(1) });
  assert.equal(s.puntuables.length, 100);
  assert.equal(s.reserva.length, 5);
  const ids = [...s.puntuables, ...s.reserva].map((q) => q.id);
  assert.equal(new Set(ids).size, 105);
  const cuenta = {};
  s.puntuables.forEach((q) => (cuenta[q.bloque] = (cuenta[q.bloque] || 0) + 1));
  assert.deepEqual(cuenta, { I: 19, II: 10, III: 17, IV: 23, V: 17, VI: 14 });
  assert.equal(s.incompleto, false);
  assert.equal(s.desequilibrado, false);
});

test('si un bloque no tiene preguntas, el déficit se reparte y se avisa', () => {
  const sinII = banco.filter((q) => q.bloque !== 'II');
  const s = sortear({ ...base, preguntas: sinII, rng: mulberry32(2) });
  assert.equal(s.puntuables.length, 100);
  assert.equal(s.reparto.II, 0);
  assert.equal(s.desequilibrado, true);
  assert.equal(new Set([...s.puntuables, ...s.reserva].map((q) => q.id)).size, 105);
});

test('banco con menos de 105 preguntas: se usan las que hay y se avisa', () => {
  const s = sortear({ ...base, preguntas: banco.slice(0, 60), rng: mulberry32(3) });
  assert.equal(s.incompleto, true);
  assert.equal(s.puntuables.length + s.reserva.length, 60);
  assert.equal(s.reserva.length, 5);
});

test('no repetición: simulacros seguidos no repiten mientras queden sin usar', () => {
  let usadas = {};
  const rng = mulberry32(7);
  const vistos = new Set();
  for (let n = 1; n <= 2; n++) {
    const s = sortear({ ...base, usadas, rng });
    const todas = [...s.puntuables, ...s.reserva];
    todas.forEach((q) => { assert.ok(!vistos.has(q.id), 'repetida ' + q.id); vistos.add(q.id); });
    usadas = registrarUsadas(usadas, todas, banco, n);
  }
  assert.equal(vistos.size, 210);
});

test('cuando un bloque se agota, rellena con las usadas hace más tiempo y reinicia el ciclo', () => {
  let usadas = {};
  const rng = mulberry32(11);
  const porBloqueIds = {};
  banco.forEach((q) => (porBloqueIds[q.bloque] ||= []).push(q.id));
  for (let n = 1; n <= 6; n++) {
    const s = sortear({ ...base, usadas, rng });
    const todas = [...s.puntuables, ...s.reserva];
    assert.equal(new Set(todas.map((q) => q.id)).size, 105);
    usadas = registrarUsadas(usadas, todas, banco, n);
    // nunca debe quedar un bloque con todas sus preguntas marcadas (ciclo reiniciado)
    for (const b of Object.keys(porBloqueIds)) {
      assert.ok(porBloqueIds[b].some((id) => usadas[id] === undefined) || n === 0, `bloque ${b} sin reiniciar`);
    }
  }
});

test('el relleno prefiere las usadas hace más tiempo', () => {
  const bloque = banco.filter((q) => q.bloque === 'II'); // 30 preguntas
  const usadas = {};
  bloque.forEach((q, i) => (usadas[q.id] = i < 15 ? 1 : 2)); // 1 = antiguo, 2 = reciente
  const s = sortear({ preguntas: bloque, temario, calibracion: provisional, usadas, rng: mulberry32(5), nPunt: 20, nRes: 0 });
  const antiguas = bloque.slice(0, 15).map((q) => q.id);
  assert.equal(s.puntuables.length, 20);
  antiguas.forEach((id) => assert.ok(s.puntuables.some((q) => q.id === id)));
});

test('penalización: casos límite', () => {
  const casi = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
  let r = puntuar(100, 0, 100); casi(r.directa, 100); casi(r.nota, 50);        // todo bien
  r = puntuar(0, 100, 100); casi(r.directa, -100 / 3); casi(r.nota, 0);        // todo mal: recortada a 0
  r = puntuar(0, 0, 100); casi(r.directa, 0); casi(r.nota, 0);                 // todo en blanco
  r = puntuar(60, 30, 100); casi(r.directa, 50); casi(r.nota, 25);             // mezcla
  r = puntuar(10, 33, 100); casi(r.directa, -1); casi(r.nota, 0);              // negativa
  r = puntuar(70, 6, 100); casi(r.directa, 68); casi(r.nota, 34);
});

test('corregir cuenta aciertos, errores y blancos por índice original', () => {
  const qs = banco.slice(0, 6);
  const resp = { [qs[0].id]: qs[0].correcta, [qs[1].id]: (qs[1].correcta + 1) % 4, [qs[2].id]: qs[2].correcta };
  const c = corregir(qs, resp);
  assert.equal(c.aciertos, 2); assert.equal(c.errores, 1); assert.equal(c.blancos, 3);
  assert.ok(Math.abs(c.directa - (2 - 1 / 3)) < 1e-9);
  assert.ok(Math.abs(c.nota - (2 - 1 / 3) * 50 / 6) < 1e-9);
});

test('barajar opciones conserva la correcta', () => {
  const rng = mulberry32(42);
  for (const q of banco) {
    const orden = barajarOpciones(q, rng);
    assert.deepEqual([...orden].sort(), [0, 1, 2, 3]);
    const mostradas = orden.map((o) => q.opciones[o]);
    const pos = orden.indexOf(q.correcta);
    assert.equal(mostradas[pos], q.opciones[q.correcta]);
  }
  // y el barajado realmente cambia el orden alguna vez
  assert.ok(banco.some((q) => barajarOpciones(q, rng).join() !== '0,1,2,3'));
});
