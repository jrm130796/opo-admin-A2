// Perfiles y progreso en localStorage; cada acceso va en try/catch con copia en memoria.
const memoria = {};
export const clavePerfil = (n) => `gace_a2_perfil_${n}`;
const CLAVE_ACTIVO = 'gace_a2_activo';

function leer(k) {
  try { const v = localStorage.getItem(k); if (v !== null) return v; } catch (e) { /* sin acceso */ }
  return k in memoria ? memoria[k] : null;
}
function escribir(k, v) {
  memoria[k] = v;
  try { localStorage.setItem(k, v); return true; } catch (e) { return false; }
}

export function perfilVacio(n) {
  return { version: 1, nombre: `Perfil ${n}`, usadas: {}, ciclo: 0, historial: [], enCurso: null };
}

export function cargarPerfil(n) {
  const base = perfilVacio(n);
  try {
    const raw = leer(clavePerfil(n));
    if (!raw) return base;
    const o = JSON.parse(raw);
    return { ...base, ...o, usadas: o.usadas || {}, historial: Array.isArray(o.historial) ? o.historial : [] };
  } catch (e) { return base; }
}
export const guardarPerfil = (n, p) => escribir(clavePerfil(n), JSON.stringify(p));

export function perfilActivo() { const v = Number(leer(CLAVE_ACTIVO)); return v === 2 ? 2 : 1; }
export const fijarPerfilActivo = (n) => escribir(CLAVE_ACTIVO, String(n));

export function exportarJSON(p) {
  return JSON.stringify({ tipo: 'gace-a2-progreso', ...p, exportado: new Date().toISOString() }, null, 2);
}
/** Valida e interpreta un JSON importado. Lanza Error si no es válido. */
export function importarJSON(texto, n) {
  let o;
  try { o = JSON.parse(texto); } catch (e) { throw new Error('El fichero no es JSON válido.'); }
  if (!o || o.tipo !== 'gace-a2-progreso' || typeof o.usadas !== 'object' || !Array.isArray(o.historial)) {
    throw new Error('El fichero no es un progreso exportado por esta web.');
  }
  const { tipo, exportado, ...resto } = o;
  return { ...perfilVacio(n), ...resto, enCurso: null };
}
