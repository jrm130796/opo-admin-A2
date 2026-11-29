// Lógica pura (sin DOM): reparto, sorteo, corrección, barajado y no repetición.

export const N_PUNTUABLES = 100;
export const N_RESERVA = 5;

/** RNG determinista (para pruebas). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function barajar(lista, rng = Math.random) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Método de restos mayores. pesos: {id: número}. Suma exactamente `total`. */
export function repartoMayores(pesos, total) {
  const ids = Object.keys(pesos);
  const suma = ids.reduce((s, k) => s + pesos[k], 0);
  const res = {};
  if (ids.length === 0) return res;
  if (!(suma > 0)) { ids.forEach((k) => (res[k] = 0)); return res; }
  const restos = [];
  let asignado = 0;
  ids.forEach((k, i) => {
    const cuota = (pesos[k] * total) / suma;
    res[k] = Math.floor(cuota + 1e-9);
    asignado += res[k];
    restos.push({ k, resto: cuota - res[k], i });
  });
  restos.sort((x, y) => y.resto - x.resto || x.i - y.i);
  for (let n = 0; n < total - asignado; n++) res[restos[n % restos.length].k]++;
  return res;
}

/** Reparto con tope por bloque; el déficit pasa a los demás según su peso. */
export function repartoConCapacidad(pesos, total, cap) {
  const res = {};
  let activos = Object.keys(pesos);
  let restante = total;
  while (activos.length && restante > 0) {
    let p = {};
    activos.forEach((k) => (p[k] = pesos[k]));
    if (!activos.some((k) => p[k] > 0)) activos.forEach((k) => (p[k] = 1));
    const r = repartoMayores(p, restante);
    const exceden = activos.filter((k) => r[k] > (cap[k] ?? 0));
    if (!exceden.length) { activos.forEach((k) => (res[k] = r[k])); restante = 0; break; }
    exceden.forEach((k) => { res[k] = cap[k] ?? 0; restante -= res[k]; });
    activos = activos.filter((k) => !exceden.includes(k));
  }
  Object.keys(pesos).forEach((k) => { if (res[k] === undefined) res[k] = 0; });
  return res;
}

/** Pesos por bloque: calibración definitiva si existe y es válida; si no, nº de temas. */
export function pesosReparto(temario, calibracion) {
  const porTemas = {};
  temario.bloques.forEach((b) => (porTemas[b.id] = b.temas.length));
  const c = calibracion;
  if (c && c.provisional === false && c.preguntas_por_bloque) {
    const p = {};
    let ok = true;
    temario.bloques.forEach((b) => {
      const v = c.preguntas_por_bloque[b.id];
      if (typeof v !== 'number' || !isFinite(v) || v < 0) ok = false;
      p[b.id] = v;
    });
    if (ok && Object.values(p).reduce((s, x) => s + x, 0) > 0) return { pesos: p, provisional: false };
  }
  return { pesos: porTemas, provisional: true };
}

function elegirEnBloque(candidatas, k, usadas, rng) {
  const sin = barajar(candidatas.filter((q) => usadas[q.id] === undefined), rng);
  if (sin.length >= k) return sin.slice(0, k);
  // Faltan: se rellena con las usadas hace más tiempo (número de ciclo menor primero).
  const con = barajar(candidatas.filter((q) => usadas[q.id] !== undefined), rng)
    .sort((a, b) => usadas[a.id] - usadas[b.id]);
  return sin.concat(con.slice(0, k - sin.length));
}

function elegir(porBloque, reparto, usadas, rng) {
  const out = [];
  for (const b of Object.keys(reparto)) {
    if (reparto[b] > 0) out.push(...elegirEnBloque(porBloque[b] || [], reparto[b], usadas, rng));
  }
  return out;
}

/**
 * Sortea un simulacro.
 * @returns {{puntuables:[], reserva:[], reparto, ideal, incompleto, desequilibrado, faltan, totalBanco}}
 */
export function sortear({ preguntas, temario, calibracion, usadas = {}, rng = Math.random,
  nPunt = N_PUNTUABLES, nRes = N_RESERVA }) {
  const { pesos } = pesosReparto(temario, calibracion);
  const porBloque = {};
  Object.keys(pesos).forEach((b) => (porBloque[b] = []));
  preguntas.forEach((q) => { if (porBloque[q.bloque]) porBloque[q.bloque].push(q); });
  const validas = Object.values(porBloque).reduce((s, l) => s + l.length, 0);

  let reserva = Math.min(nRes, validas);
  let punt = Math.min(nPunt, validas - reserva);
  const cap = {};
  Object.keys(pesos).forEach((b) => (cap[b] = porBloque[b].length));

  const ideal = repartoMayores(pesos, punt);
  const reparto = repartoConCapacidad(pesos, punt, cap);
  const puntuables = elegir(porBloque, reparto, usadas, rng);

  const elegidas = new Set(puntuables.map((q) => q.id));
  const resto = {};
  const capRes = {};
  Object.keys(pesos).forEach((b) => {
    resto[b] = porBloque[b].filter((q) => !elegidas.has(q.id));
    capRes[b] = resto[b].length;
  });
  const repartoRes = repartoConCapacidad(pesos, reserva, capRes);
  const res = barajar(elegir(resto, repartoRes, usadas, rng), rng);

  const desequilibrado = Object.keys(pesos).some((b) => reparto[b] !== ideal[b]);
  return {
    puntuables: barajar(puntuables, rng), reserva: res,
    reparto, ideal, repartoReserva: repartoRes,
    incompleto: punt < nPunt || reserva < nRes,
    desequilibrado,
    faltan: nPunt + nRes - (puntuables.length + res.length),
    totalBanco: validas,
  };
}

/**
 * Registra preguntas usadas con el número de ciclo `n` (mayor = más reciente).
 * Si un bloque queda agotado, su ciclo se reinicia conservando solo las repetidas ahora.
 */
export function registrarUsadas(usadas, usadasAhora, preguntas, n) {
  const antes = new Set(Object.keys(usadas));
  const nuevo = { ...usadas };
  usadasAhora.forEach((q) => (nuevo[q.id] = n));
  const bloques = new Set(preguntas.map((q) => q.bloque));
  for (const b of bloques) {
    const delBloque = preguntas.filter((q) => q.bloque === b);
    if (delBloque.every((q) => nuevo[q.id] !== undefined)) {
      delBloque.forEach((q) => {
        const repetida = usadasAhora.some((u) => u.id === q.id) && antes.has(q.id);
        if (!repetida) delete nuevo[q.id];
      });
    }
  }
  return nuevo;
}

/** Orden de presentación de las opciones: orden[p] = índice original mostrado en la posición p. */
export function barajarOpciones(q, rng = Math.random) {
  return barajar(q.opciones.map((_, i) => i), rng);
}

/** Puntuación: aciertos − errores/3, blancos no restan. respuestas: {id: índice original | undefined}. */
export function puntuar(aciertos, errores, nPuntuables) {
  const directa = aciertos - errores / 3;
  const nota = nPuntuables > 0 ? (Math.max(0, directa) * 50) / nPuntuables : 0;
  return { directa, nota };
}

export function corregir(puntuables, respuestas) {
  let aciertos = 0, errores = 0, blancos = 0;
  const porBloque = {};
  const detalle = puntuables.map((q) => {
    const r = respuestas[q.id];
    const pb = (porBloque[q.bloque] ||= { aciertos: 0, errores: 0, blancos: 0, total: 0 });
    pb.total++;
    let estado;
    if (r === undefined || r === null) { blancos++; pb.blancos++; estado = 'blanco'; }
    else if (r === q.correcta) { aciertos++; pb.aciertos++; estado = 'acierto'; }
    else { errores++; pb.errores++; estado = 'error'; }
    return { q, respuesta: r ?? null, estado };
  });
  const { directa, nota } = puntuar(aciertos, errores, puntuables.length);
  return { aciertos, errores, blancos, directa, nota, n: puntuables.length, porBloque, detalle };
}
