import { sortear, registrarUsadas, barajarOpciones, corregir, pesosReparto, repartoMayores,
  N_PUNTUABLES, N_RESERVA } from './logica.js';
import { cargarPerfil, guardarPerfil, perfilActivo, fijarPerfilActivo, exportarJSON, importarJSON,
  perfilVacio } from './almacen.js';

const DURACION = 90 * 60; // segundos
const AVISO_RESTANTE = 10 * 60;
const $app = document.getElementById('app');
const $barra = document.getElementById('barra-perfil');

const S = { temario: null, calib: null, preguntas: [], porId: {}, error: null, n: perfilActivo(),
  perfil: null, ex: null, prac: null, resultado: null, timer: null, msg: '' };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const urlSegura = (u) => (typeof u === 'string' && /^https:\/\//i.test(u) ? u : null);
const LETRAS = ['A', 'B', 'C', 'D'];
const fmt = (x, d = 2) => Number(x).toFixed(d).replace('.', ',');

/* ---------- carga ---------- */
async function cargarJSON(ruta, opcional) {
  try {
    const r = await fetch(ruta, { cache: 'no-cache' });
    if (!r.ok) { if (opcional) return null; throw new Error(`${ruta}: HTTP ${r.status}`); }
    return await r.json();
  } catch (e) { if (opcional) return null; throw e; }
}

async function iniciar() {
  S.perfil = cargarPerfil(S.n);
  try { S.temario = await cargarJSON('datos/temario.json'); }
  catch (e) { S.error = 'No se pudo cargar datos/temario.json. ' + e.message; }
  S.calib = await cargarJSON('datos/calibracion.json', true);
  try {
    const p = await cargarJSON('datos/preguntas.json');
    if (!Array.isArray(p)) throw new Error('datos/preguntas.json no es una lista.');
    S.preguntas = p.filter((q) => q && Array.isArray(q.opciones) && q.opciones.length === 4 &&
      Number.isInteger(q.correcta) && q.correcta >= 0 && q.correcta < 4);
    S.preguntas.forEach((q) => (S.porId[q.id] = q));
    S.descartadas = p.length - S.preguntas.length;
  } catch (e) { S.sinBanco = 'No se ha podido cargar el banco de preguntas (datos/preguntas.json). ' + e.message; }
  barra(); portada();
}

/* ---------- perfiles ---------- */
function barra() {
  const nombres = [1, 2].map((n) => cargarPerfil(n).nombre);
  $barra.innerHTML = `<div class="fila">
    <label for="sel-perfil" class="suave">Perfil</label>
    <select id="sel-perfil">${[1, 2].map((n) => `<option value="${n}" ${n === S.n ? 'selected' : ''}>${esc(nombres[n - 1])}</option>`).join('')}</select>
    <button data-act="renombrar">Renombrar</button></div>`;
}
function guardar() { guardarPerfil(S.n, S.perfil); }

/* ---------- portada ---------- */
function repartoActual() { return pesosReparto(S.temario, S.calib); }

function portada() {
  clearInterval(S.timer); S.ex = null; S.prac = null; S.resultado = null;
  if (S.error) { $app.innerHTML = `<div class="error">${esc(S.error)}</div>`; return; }
  const { pesos, provisional } = repartoActual();
  const ideal = repartoMayores(pesos, N_PUNTUABLES);
  const nota = S.calib?.nota || 'Estimación a partir de exámenes reales; no es una regla oficial.';
  const porBloque = {};
  S.preguntas.forEach((q) => (porBloque[q.bloque] = (porBloque[q.bloque] || 0) + 1));
  const usadas = S.perfil.usadas;
  const nUsadas = Object.keys(usadas).filter((id) => S.porId[id]).length;
  const enCurso = S.perfil.enCurso && S.perfil.enCurso.ids?.every((i) => S.porId[i.id]);

  $app.innerHTML = `
    ${S.msg ? `<div class="aviso">${esc(S.msg)}</div>` : ''}
    ${S.sinBanco ? `<div class="error"><strong>Aún no hay preguntas.</strong> ${esc(S.sinBanco)} Sin banco no se pueden generar simulacros ni práctica.</div>` : ''}
    ${S.descartadas ? `<div class="aviso">Se han ignorado ${S.descartadas} preguntas con formato no válido.</div>` : ''}
    <div class="aviso"><strong>Sobre el reparto por bloques.</strong> ${esc(nota)}
      El reparto es una estimación a partir de exámenes reales y no una regla oficial.
      ${provisional ? '<strong>Ahora mismo es provisional y proporcional al número de temas</strong> (aún no hay calibración definitiva).' : ''}</div>
    <div class="tarjeta"><h2 style="margin-top:0">Simulacro</h2>
      <p>${N_PUNTUABLES} preguntas puntuables + ${N_RESERVA} de reserva (no puntúan), 90 minutos. Cada error resta 1/3; los blancos no restan.</p>
      ${enCurso ? `<div class="fila"><button class="primario" data-act="reanudar">Reanudar simulacro en curso</button>
        <button data-act="descartar-curso">Descartarlo</button></div>` : ''}
      <button class="primario" data-act="nuevo-simulacro" ${S.preguntas.length ? '' : 'disabled'}>Empezar simulacro nuevo</button>
      <p class="suave">Banco: ${S.preguntas.length} preguntas · ya usadas por este perfil: ${nUsadas}.</p></div>
    <div class="tarjeta"><h2 style="margin-top:0">Modo práctica</h2>
      <p>Por bloque o por tema, con corrección al momento, explicación y enlace al BOE.</p>
      <button data-act="config-practica" ${S.preguntas.length ? '' : 'disabled'}>Elegir práctica</button></div>
    <div class="tarjeta"><h2 style="margin-top:0">Reparto del simulacro</h2>
      <div class="tabla-scroll"><table><thead><tr><th>Bloque</th><th class="num">Temas</th><th class="num">Preguntas</th><th class="num">En el banco</th></tr></thead><tbody>
      ${S.temario.bloques.map((b) => `<tr><td>${esc(b.id)}. ${esc(b.nombre)}</td><td class="num">${b.temas.length}</td>
        <td class="num">${ideal[b.id]}</td><td class="num">${porBloque[b.id] || 0}</td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="tarjeta"><h2 style="margin-top:0">Historial de simulacros</h2>${historialHTML()}</div>
    <div class="tarjeta"><h2 style="margin-top:0">Copia del progreso</h2>
      <p class="suave">Descarga el progreso del perfil activo para llevarlo a otro navegador.</p>
      <div class="fila"><button data-act="exportar">Exportar JSON</button>
      <label class="btn" for="fich-import">Importar JSON</label>
      <input type="file" id="fich-import" accept="application/json,.json" hidden></div></div>`;
}

function historialHTML() {
  const h = S.perfil.historial;
  if (!h.length) return '<p class="suave">Todavía no hay simulacros entregados.</p>';
  return `<div class="tabla-scroll"><table><thead><tr><th>Fecha</th><th class="num">Nota /50</th><th class="num">Aciertos</th><th class="num">Errores</th><th class="num">Blancos</th></tr></thead><tbody>
    ${h.slice().reverse().map((x) => `<tr><td>${esc(new Date(x.fecha).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }))}${x.incompleto ? ' *' : ''}</td>
    <td class="num">${fmt(x.nota)}</td><td class="num">${x.aciertos}</td><td class="num">${x.errores}</td><td class="num">${x.blancos}</td></tr>`).join('')}
    </tbody></table></div><p class="suave">* simulacro incompleto o desequilibrado por falta de preguntas.</p>`;
}

/* ---------- simulacro ---------- */
function nuevoSimulacro() {
  const s = sortear({ preguntas: S.preguntas, temario: S.temario, calibracion: S.calib, usadas: S.perfil.usadas });
  if (!s.puntuables.length) { S.msg = 'No hay preguntas suficientes para un simulacro.'; return portada(); }
  const ids = [...s.puntuables.map((q) => ({ id: q.id, reserva: false })), ...s.reserva.map((q) => ({ id: q.id, reserva: true }))];
  ids.forEach((i) => (i.orden = barajarOpciones(S.porId[i.id])));
  S.perfil.ciclo = (S.perfil.ciclo || 0) + 1;
  S.perfil.usadas = registrarUsadas(S.perfil.usadas, [...s.puntuables, ...s.reserva], S.preguntas, S.perfil.ciclo);
  const avisos = [];
  if (s.totalBanco < N_PUNTUABLES + N_RESERVA) avisos.push(`El banco solo tiene ${s.totalBanco} preguntas (hacen falta ${N_PUNTUABLES + N_RESERVA}): simulacro incompleto, con ${s.puntuables.length} puntuables y ${s.reserva.length} de reserva.`);
  else if (s.desequilibrado) avisos.push('Algún bloque no tiene preguntas suficientes: el déficit se ha repartido entre los demás y el simulacro queda desequilibrado respecto al reparto previsto.');
  S.perfil.enCurso = { ids, respuestas: {}, dudosas: [], fin: Date.now() + DURACION * 1000, actual: 0, avisos, reparto: s.reparto };
  guardar(); abrirSimulacro();
}

function abrirSimulacro() {
  S.ex = S.perfil.enCurso; S.ex.aviso10 = false;
  clearInterval(S.timer);
  S.timer = setInterval(tick, 1000);
  pintarSimulacro(); tick();
}
const restante = () => Math.max(0, Math.round((S.ex.fin - Date.now()) / 1000));
function tick() {
  if (!S.ex) return;
  const r = restante();
  const el = document.getElementById('crono');
  if (el) {
    el.textContent = `${String(Math.floor(r / 60)).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}`;
    el.classList.toggle('poco', r <= AVISO_RESTANTE);
  }
  if (r <= AVISO_RESTANTE && r > 0 && !S.ex.aviso10) {
    S.ex.aviso10 = true;
    const a = document.getElementById('aviso-tiempo');
    if (a) { a.hidden = false; a.textContent = 'Quedan 10 minutos o menos.'; }
  }
  if (r <= 0) { clearInterval(S.timer); entregar(true); }
}

function pintarSimulacro() {
  const ex = S.ex, i = ex.actual, it = ex.ids[i], q = S.porId[it.id];
  const resp = ex.respuestas[q.id];
  const duda = ex.dudosas.includes(q.id);
  const nPunt = ex.ids.filter((x) => !x.reserva).length;
  const mapa = ex.ids.map((x, k) => {
    const cl = [ex.respuestas[x.id] !== undefined ? 'resp' : '', ex.dudosas.includes(x.id) ? 'duda' : '', k === i ? 'actual' : '', x.reserva ? 'res' : ''].join(' ');
    return `<button class="${cl}" data-act="ir" data-i="${k}" aria-label="Pregunta ${k + 1}${x.reserva ? ' reserva' : ''}${ex.respuestas[x.id] !== undefined ? ', respondida' : ''}${ex.dudosas.includes(x.id) ? ', dudosa' : ''}" ${k === i ? 'aria-current="true"' : ''}>${k + 1}</button>`;
  }).join('');
  $app.innerHTML = `
    ${ex.avisos.map((a) => `<div class="aviso">${esc(a)}</div>`).join('')}
    <div class="fila"><span class="crono" id="crono" role="timer">--:--</span>
      <span class="suave crece">Pregunta ${i + 1} de ${ex.ids.length}</span>
      <button class="primario" data-act="entregar">Entregar</button></div>
    <div id="aviso-tiempo" class="aviso" ${ex.aviso10 ? '' : 'hidden'}>Quedan 10 minutos o menos.</div>
    <div class="tarjeta">
      ${it.reserva ? '<span class="etq reserva">reserva</span><span class="suave">No puntúa.</span><br>' : ''}
      ${etiquetas(q)}
      <p class="enunciado">${esc(q.enunciado)}</p>
      ${it.orden.map((o, p) => `<button class="opcion" data-act="resp" data-o="${o}" aria-pressed="${resp === o}"><span class="letra">${LETRAS[p]}</span><span>${esc(q.opciones[o])}</span></button>`).join('')}
      <div class="fila"><button data-act="duda" aria-pressed="${duda}">${duda ? 'Quitar marca de dudosa' : 'Marcar como dudosa'}</button>
        <button data-act="blanco" ${resp === undefined ? 'disabled' : ''}>Dejar en blanco</button></div>
      <div class="fila"><button data-act="ir" data-i="${i - 1}" ${i === 0 ? 'disabled' : ''}>Anterior</button>
        <button data-act="ir" data-i="${i + 1}" ${i === ex.ids.length - 1 ? 'disabled' : ''}>Siguiente</button></div>
    </div>
    <details class="tarjeta" open><summary>Mapa de preguntas (1-${nPunt}${ex.ids.length > nPunt ? `, reserva ${nPunt + 1}-${ex.ids.length}` : ''})</summary>
      <div class="mapa">${mapa}</div>
      <p class="suave">Relleno = respondida · ? = dudosa · borde discontinuo = reserva.</p></details>`;
  tick();
}

function etiquetas(q) {
  return `${q.estado !== 'revisada' ? '<span class="etq prueba">PRUEBA</span>' : ''}${q.origen === 'oficial' ? '<span class="etq oficial">oficial</span>' : ''}`;
}

function accionSimulacro(act, d) {
  const ex = S.ex, it = ex.ids[ex.actual], id = it.id;
  if (act === 'resp') {
    const o = Number(d.o);
    if (ex.respuestas[id] === o) delete ex.respuestas[id]; else ex.respuestas[id] = o;
  } else if (act === 'blanco') delete ex.respuestas[id];
  else if (act === 'duda') { const k = ex.dudosas.indexOf(id); if (k >= 0) ex.dudosas.splice(k, 1); else ex.dudosas.push(id); }
  else if (act === 'ir') { const k = Number(d.i); if (k >= 0 && k < ex.ids.length) ex.actual = k; }
  else if (act === 'entregar') {
    const sin = ex.ids.filter((x) => !x.reserva && ex.respuestas[x.id] === undefined).length;
    if (!confirm(`¿Entregar el simulacro? Hay ${sin} preguntas puntuables en blanco.`)) return;
    return entregar(false);
  }
  guardar(); pintarSimulacro();
}

function entregar(auto) {
  clearInterval(S.timer);
  const ex = S.perfil.enCurso || S.ex;
  const punt = ex.ids.filter((x) => !x.reserva).map((x) => S.porId[x.id]);
  const c = corregir(punt, ex.respuestas);
  const reserva = ex.ids.filter((x) => x.reserva).map((x) => S.porId[x.id]);
  const incompleto = ex.avisos.length > 0;
  S.perfil.historial.push({ fecha: Date.now(), nota: c.nota, directa: c.directa, aciertos: c.aciertos, errores: c.errores,
    blancos: c.blancos, n: c.n, porBloque: c.porBloque, incompleto });
  S.perfil.enCurso = null; guardar();
  S.ex = null;
  S.resultado = { c, reserva, auto, avisos: ex.avisos, ex };
  resultados();
}

/* ---------- resultados ---------- */
function citaHTML(q) {
  const c = q.cita || {}, u = urlSegura(c.url);
  const texto = [c.norma, c.articulo].filter(Boolean).join(', ');
  return u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(texto || 'Ver en el BOE')}</a>` : esc(texto || 'Sin cita');
}
function respuestaCorrectaHTML(q) {
  return `<strong>Correcta:</strong> ${esc(q.opciones[q.correcta])}`;
}

function resultados() {
  const { c, reserva, auto, avisos } = S.resultado;
  const bloques = S.temario.bloques;
  const fallos = c.detalle.filter((d) => d.estado !== 'acierto');
  $app.innerHTML = `
    ${auto ? '<div class="aviso">Se acabó el tiempo: el simulacro se ha entregado automáticamente.</div>' : ''}
    ${avisos.map((a) => `<div class="aviso">${esc(a)}</div>`).join('')}
    <div class="tarjeta"><h2 style="margin-top:0">Resultado</h2>
      <div class="nota">${fmt(c.nota)} <span class="suave">/ 50</span></div>
      <div class="fila"><span>Aciertos: <strong>${c.aciertos}</strong></span><span>Errores: <strong>${c.errores}</strong></span>
        <span>Blancos: <strong>${c.blancos}</strong></span></div>
      <h3>Cómo se calcula</h3>
      <p><strong>Puntuación directa</strong> = aciertos − errores / 3 = ${c.aciertos} − ${c.errores}/3 = <strong>${fmt(c.directa)}</strong>. Los blancos no restan.<br>
      <strong>Nota sobre 50</strong> = máx(0, directa) × 50 / ${c.n} (preguntas puntuables) = <strong>${fmt(c.nota)}</strong>.
      Las preguntas de reserva no puntúan.</p>
      <div class="aviso">La conversión oficial de la puntuación directa y la puntuación mínima para aprobar las fija la Comisión cada año.
        El 25 es solo orientativo: no es una garantía de aprobado.</div></div>
    <div class="tarjeta"><h3 style="margin-top:0">Por bloque</h3><div class="tabla-scroll"><table>
      <thead><tr><th>Bloque</th><th class="num">Aciertos</th><th class="num">Errores</th><th class="num">Blancos</th><th class="num">Total</th></tr></thead><tbody>
      ${bloques.map((b) => { const p = c.porBloque[b.id]; return p ? `<tr><td>${esc(b.id)}. ${esc(b.nombre)}</td><td class="num">${p.aciertos}</td><td class="num">${p.errores}</td><td class="num">${p.blancos}</td><td class="num">${p.total}</td></tr>` : ''; }).join('')}
      </tbody></table></div></div>
    <div class="tarjeta"><h3 style="margin-top:0">Fallos y blancos (${fallos.length})</h3>
      ${fallos.length ? '' : '<p>Sin fallos ni blancos.</p>'}
      ${fallos.map((d) => fichaFallo(d)).join('')}</div>
    ${reserva.length ? `<div class="tarjeta"><h3 style="margin-top:0">Preguntas de reserva (no puntúan)</h3>
      ${reserva.map((q) => { const r = S.resultado.ex.respuestas[q.id]; return fichaFallo({ q, respuesta: r ?? null, estado: r === undefined ? 'blanco' : r === q.correcta ? 'acierto' : 'error' }, true); }).join('')}</div>` : ''}
    <div class="tarjeta"><h3 style="margin-top:0">Historial del perfil</h3>${historialHTML()}</div>
    <button class="primario" data-act="portada">Volver a la portada</button>`;
}

function fichaFallo(d, reserva) {
  const q = d.q;
  const tuya = d.respuesta === null ? '<em>en blanco</em>' : esc(q.opciones[d.respuesta]);
  return `<div class="fallo ${d.estado === 'blanco' ? 'blanco' : ''}">
    ${reserva ? '<span class="etq reserva">reserva</span>' : ''}${etiquetas(q)}<span class="suave">Bloque ${esc(q.bloque)} · tema ${esc(q.tema)} · ${d.estado}</span>
    <p>${esc(q.enunciado)}</p>
    <p>Tu respuesta: ${tuya}<br>${respuestaCorrectaHTML(q)}</p>
    <p>${esc(q.explicacion)}</p><p class="suave">Cita: ${citaHTML(q)}</p></div>`;
}

/* ---------- práctica ---------- */
function configPractica() {
  const opcionesTema = S.temario.bloques.map((b) => `<optgroup label="Bloque ${esc(b.id)}">${b.temas.map((t) => `<option value="t:${t.id}">Tema ${t.id}: ${esc(t.titulo.slice(0, 70))}</option>`).join('')}</optgroup>`).join('');
  const opcionesBloque = S.temario.bloques.map((b) => `<option value="b:${b.id}">Bloque ${esc(b.id)}: ${esc(b.nombre)}</option>`).join('');
  $app.innerHTML = `<div class="tarjeta"><h2 style="margin-top:0">Práctica</h2>
    <div class="fila"><label for="p-ambito">Ámbito</label></div>
    <select id="p-ambito" class="crece" style="width:100%"><option value="todo">Todo el temario</option>
      <optgroup label="Por bloque">${opcionesBloque}</optgroup><optgroup label="Por tema">${opcionesTema}</optgroup></select>
    <div class="fila"><label for="p-n">Número de preguntas</label><input id="p-n" type="number" min="1" max="200" value="10" inputmode="numeric"></div>
    <p id="p-disp" class="suave"></p>
    <div class="fila"><button class="primario" data-act="empezar-practica">Empezar</button><button data-act="portada">Cancelar</button></div></div>`;
  const act = () => {
    const n = filtrarPractica(document.getElementById('p-ambito').value).length;
    document.getElementById('p-disp').textContent = `Preguntas disponibles: ${n}`;
  };
  document.getElementById('p-ambito').addEventListener('change', act); act();
}
function filtrarPractica(v) {
  if (v.startsWith('b:')) return S.preguntas.filter((q) => q.bloque === v.slice(2));
  if (v.startsWith('t:')) return S.preguntas.filter((q) => String(q.tema) === v.slice(2));
  return S.preguntas;
}
function empezarPractica() {
  const v = document.getElementById('p-ambito').value;
  const n = Math.max(1, Math.min(200, Number(document.getElementById('p-n').value) || 10));
  const pool = filtrarPractica(v);
  if (!pool.length) { alert('No hay preguntas en ese ámbito.'); return; }
  const lista = [...pool].sort(() => Math.random() - 0.5).slice(0, n);
  S.prac = { lista: lista.map((q) => ({ id: q.id, orden: barajarOpciones(q) })), i: 0, resp: {}, solicitadas: n };
  pintarPractica();
}
function pintarPractica() {
  const p = S.prac;
  if (p.i >= p.lista.length) return finPractica();
  const it = p.lista[p.i], q = S.porId[it.id], r = p.resp[q.id], resuelta = r !== undefined;
  $app.innerHTML = `
    ${p.lista.length < p.solicitadas ? `<div class="aviso">Solo hay ${p.lista.length} preguntas disponibles en este ámbito.</div>` : ''}
    <div class="fila"><span class="suave crece">Pregunta ${p.i + 1} de ${p.lista.length}</span><button data-act="portada">Salir</button></div>
    <div class="tarjeta">${etiquetas(q)}<p class="enunciado">${esc(q.enunciado)}</p>
      ${it.orden.map((o, k) => {
        const cl = resuelta ? (o === q.correcta ? 'ok' : o === r ? 'mal' : '') : '';
        return `<button class="opcion ${cl}" data-act="prac-resp" data-o="${o}" ${resuelta ? 'disabled' : ''}><span class="letra">${LETRAS[k]}</span><span>${esc(q.opciones[o])}</span></button>`;
      }).join('')}
      ${resuelta ? `<p><strong>${r === q.correcta ? 'Correcto.' : 'Incorrecto.'}</strong> ${esc(q.explicacion)}</p><p class="suave">Cita: ${citaHTML(q)}</p>
        <button class="primario" data-act="prac-sig">${p.i + 1 < p.lista.length ? 'Siguiente' : 'Ver resumen'}</button>` : ''}</div>`;
}
function finPractica() {
  const p = S.prac;
  const ac = p.lista.filter((it) => p.resp[it.id] === S.porId[it.id].correcta).length;
  $app.innerHTML = `<div class="tarjeta"><h2 style="margin-top:0">Práctica terminada</h2>
    <p>Aciertos: <strong>${ac}</strong> de ${p.lista.length}.</p>
    <div class="fila"><button class="primario" data-act="config-practica">Otra práctica</button><button data-act="portada">Portada</button></div></div>`;
}

/* ---------- eventos ---------- */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  S.msg = '';
  if (S.ex && ['resp', 'blanco', 'duda', 'ir', 'entregar'].includes(act)) return accionSimulacro(act, b.dataset);
  switch (act) {
    case 'portada': if (S.ex && !confirm('El simulacro sigue en curso; podrás reanudarlo desde la portada. ¿Salir?')) return; clearInterval(S.timer); S.ex = null; return portada();
    case 'nuevo-simulacro':
      if (S.perfil.enCurso && !confirm('Hay un simulacro en curso que se perderá. ¿Empezar otro?')) return;
      return nuevoSimulacro();
    case 'reanudar': return abrirSimulacro();
    case 'descartar-curso': S.perfil.enCurso = null; guardar(); return portada();
    case 'config-practica': return configPractica();
    case 'empezar-practica': return empezarPractica();
    case 'prac-resp': S.prac.resp[S.prac.lista[S.prac.i].id] = Number(b.dataset.o); return pintarPractica();
    case 'prac-sig': S.prac.i++; return pintarPractica();
    case 'renombrar': {
      const nom = prompt('Nombre del perfil:', S.perfil.nombre);
      if (nom && nom.trim()) { S.perfil.nombre = nom.trim().slice(0, 30); guardar(); barra(); }
      return;
    }
    case 'exportar': {
      const blob = new Blob([exportarJSON(S.perfil)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `progreso-gace-${S.perfil.nombre.replace(/\W+/g, '_')}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000); return;
    }
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'sel-perfil') {
    if (S.ex && !confirm('Cambiar de perfil con un simulacro abierto: podrás reanudarlo al volver. ¿Continuar?')) { barra(); return; }
    clearInterval(S.timer); S.ex = null;
    S.n = Number(e.target.value); fijarPerfilActivo(S.n); S.perfil = cargarPerfil(S.n); barra(); portada();
  } else if (e.target.id === 'fich-import') {
    const f = e.target.files[0]; if (!f) return;
    f.text().then((t) => {
      const p = importarJSON(t, S.n);
      if (!confirm(`Esto sustituye el progreso de "${S.perfil.nombre}" por el del fichero ("${p.nombre}"). ¿Continuar?`)) return;
      S.perfil = p; guardar(); barra(); S.msg = 'Progreso importado.'; portada();
    }).catch((err) => { S.msg = err.message; portada(); });
  }
});

iniciar();
