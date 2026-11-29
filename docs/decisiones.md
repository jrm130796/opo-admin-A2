# Registro de decisiones

1. **29/11/2026 — Repositorio propio.** El proyecto vive en `jrm130796/opo-admin-A2`, separado del
   proyecto de trading (`jrm130796/project`), para no mezclar reglas ni código. Es público para
   poder usar GitHub Pages gratis.
2. **29/11/2026 — Acceso a fuentes.** Se crea el entorno "Oposición GACE (BOE y EUR-Lex)" con
   acceso a boe.es y eur-lex.europa.eu. El BOE responde; EUR-Lex devuelve 202 (posible pantalla
   anti-robots), pendiente de comprobar en el bloque II.
3. **29/11/2026 — Arranque sin exámenes reales.** Mientras faltan los PDF del INAP se hace: la web
   con preguntas marcadas "PRUEBA" y un reparto provisional, y un piloto del banco solo con el BOE
   (dos temas del bloque IV), marcado "sin calibrar". Motivo: el BOE da el contenido pero no el
   estilo ni el reparto; el piloto sirve para validar formato y nivel antes de producir en masa.
4. **29/11/2026 — Preguntas de reserva.** En el simulacro las 5 de reserva se muestran pero no
   puntúan (en el examen real solo cuentan si se anula alguna). Pendiente de confirmar por el
   usuario.
5. **29/11/2026 — No repetición (propuesta del programador, pendiente de confirmar).** Las 105
   preguntas de un simulacro cuentan como usadas desde que empieza, aunque se abandone. Cuando un
   bloque se agota, su ciclo se reinicia. El modo práctica no consume preguntas. Se puede reanudar
   un simulacro en curso.
6. **29/11/2026 — Incidente.** Durante la verificación visual el programador sobrescribió y borró
   `datos/preguntas.json`. Se regeneró con el script del redactor y el contenido salió idéntico.
   Regla nueva: los agentes de código no escriben nunca en `datos/preguntas.json`; las pruebas usan
   una copia en un directorio temporal.
7. **29/11/2026 — Piloto revisado.** De 30 preguntas (temas 31 y 37), 26 aceptadas, 3 corregidas y 1
   descartada (T31-014, distractor defendible). Las lecciones del revisor se añaden a las
   instrucciones del redactor. Las preguntas siguen como "piloto_sin_calibrar".
8. **29/11/2026 — Producción a escala sin calibrar (pedido por el usuario: "avanzar ASAP").** Ronda 1
   de 20 preguntas por tema en los bloques I, IV, V y VI, en 11 lotes paralelos con revisión
   independiente por lote (docs/produccion.md). El bloque III, más conceptual, va después, y el II
   cuando se confirme el acceso a los tratados. Motivo: el reparto se ajusta luego en
   calibracion.json sin tocar las preguntas; el estilo se corrige con una pasada de revisión.
