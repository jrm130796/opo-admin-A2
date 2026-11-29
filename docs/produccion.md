# Producción del banco (ronda 1, desde el 29/11/2026)

Objetivo de la ronda 1: 20 preguntas por tema en los bloques I, IV, V y VI (sin calibrar), para
tener cuanto antes un banco que permita simulacros completos. La ronda 2 sube a 40 por tema y
aplica la calibración cuando lleguen los exámenes.

## Flujo
1. Un `redactor-preguntas` por lote escribe `datos/lotes/lote_X.json` (solo ese fichero).
2. Un `revisor-preguntas` independiente revisa el lote y escribe `datos/lotes/lote_X_revisado.json`
   (solo aceptadas y corregidas) y `docs/revisiones/lote_X.md` (informe).
3. La sesión principal fusiona los lotes revisados en `datos/preguntas.json`.

## Reglas del redactor (además de su definición y de docs/formato_datos.md)
- Identifica las normas de cada tema a partir de su título literal en `datos/temario.json`.
  Confirma el identificador BOE de cada norma en la API antes de usarla
  (https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=... o el buscador del BOE) y
  descarga el texto consolidado vigente. Nunca cites de memoria.
- Reparte las preguntas por todos los epígrafes del título del tema, no solo por el primero.
- Vigencia: usa la redacción vigente hoy. Cuidado con preceptos modificados, vigencias diferidas,
  leyes de presupuestos prorrogadas y desarrollos reglamentarios derogados o sustituidos. Si no
  puedes asegurar la vigencia, no redactes la pregunta.
- Para epígrafes conceptuales sin precepto (por ejemplo, "concepto y clases"), redacta solo si un
  precepto legal sostiene la respuesta; si no, sáltalo y dilo en el informe.
- Lecciones del piloto (docs/revision_piloto.md): comprueba cada distractor contra otros preceptos;
  reparte los matices también entre los distractores; incluye preguntas que relacionen dos
  preceptos; no nombres el artículo en todos los enunciados; varía la posición de la correcta y
  que no sea la más larga de forma sistemática.
- estado "piloto_sin_calibrar", origen "propia", fecha_verificacion "2026-11-29".
- ids T{tema}-NNN de tres cifras; si el tema ya tiene preguntas en datos/preguntas.json, continúa
  la numeración sin reutilizar ids (tampoco los descartados).
- Descargas del BOE en un directorio propio bajo /tmp/claude-0/lote_X/; procesa con python3 -I.
- Valida el JSON (ids únicos, 4 opciones distintas, correcta 0-3, tema y bloque coherentes con el
  temario) antes de terminar. No toques ningún otro fichero del repositorio. No hagas commit.
