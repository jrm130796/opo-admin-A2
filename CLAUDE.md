# Instrucciones para Claude — Simulacros GACE (A2)

## TAREAS PENDIENTES DEL USUARIO

Regla: Empieza CADA respuesta con un recordatorio breve de las tareas pendientes que sigan sin
marcar, hasta que el usuario confirme que están hechas. Cuando me confirme una, márcala con [x] en
CLAUDE.md y deja de recordarla.

- [ ] 1. Crear las carpetas /examenes y /referencias en el proyecto. (Creadas por Claude el
      29/11/2026; falta que el usuario lo confirme.)
- [ ] 2. Descargar de la sede del INAP los PDF del primer ejercicio del GACE, ingreso libre, y
      guardarlos en /examenes:
      - Convocatoria 2025 (examen de mayo de 2026): "Cuestionario GACE-L 1ej", "Plantilla de
        respuestas definitiva", y el cuestionario y la plantilla del llamamiento extraordinario.
        Página: https://sede.inap.gob.es/es/procedimientos-y-servicios/seleccion/procesos-selectivos-de-cuerpos-y-escalas-generales/cuerpo-de-gestion-de-la-administracion-civil-del-estado-ingreso-libre-convocatoria-2025
      - Lo mismo (cuestionario + plantilla definitiva) de las convocatorias anteriores
        disponibles: al menos 2024, 2023 y 2022.
      - Opcional: el enunciado del segundo ejercicio de cada año.
      - Nombres: GACE_2025_cuestionario.pdf, GACE_2025_plantilla.pdf, etc.
- [ ] 3. Exportar el documento "Oposición Gestión del Estado (A2): temario y normativa BOE" y
      guardarlo en /referencias.
- [ ] 4. Tener una cuenta de GitHub para publicar la web en GitHub Pages. (El repositorio
      jrm130796/opo-admin-A2 ya existe y es público; falta que el usuario lo confirme.)

- [ ] 5. Descargar a mano de EUR-Lex las versiones consolidadas en español del TUE y del TFUE
      (PDF o HTML) y guardarlas en /referencias como TUE_consolidado y TFUE_consolidado. EUR-Lex
      bloquea las descargas automáticas con un desafío anti-robots (29/11/2026) y no se salta.
      Sin esto no se hace el bloque II.

Sin las tareas 2 y 3 no se hace la calibración (fase 2) ni el banco definitivo (fase 3).

## Antes de trabajar

Lee `docs/encargo.md` (el encargo completo y las fases), `docs/decisiones.md` y
`docs/formato_datos.md`. Lo que no esté ahí no se ha decidido.

## Reglas

- Responde en castellano, con mensajes breves y actitud crítica. Si no sabes algo, dilo; no
  inventes normas, artículos, plazos ni enlaces.
- La sesión principal solo coordina: el código lo escribe el subagente `programador` (Sonnet), las
  preguntas las redacta `redactor-preguntas` y las revisa `revisor-preguntas` (Opus), y las
  búsquedas y descargas básicas las hace `buscador` (Haiku).
- Cada respuesta de una pregunta se comprueba contra el texto consolidado vigente del BOE
  (API: https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{ID}/texto). Nada de
  normas derogadas. Si el revisor tiene dudas, la pregunta se descarta.
- No se copian preguntas de academias. Las de exámenes oficiales del INAP se marcan como "oficial".
- No se intenta saltar el bloqueo de descargas de la sede del INAP.
- Toda decisión nueva se anota en `docs/decisiones.md` con fecha y motivo.
- Nunca subas claves, tokens ni ficheros `.env`.
