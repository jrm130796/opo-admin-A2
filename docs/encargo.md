# Encargo del usuario (29/11/2026)

## Objetivo
Web para preparar el primer ejercicio de la oposición al Cuerpo de Gestión de la Administración
Civil del Estado (GACE, A2). La usan dos personas, en móvil y ordenador. Genera simulacros
aleatorios que sean un calco del examen real.

## El examen (Anexo VII de la Resolución de 18/12/2025, BOE-A-2025-26262)
- 100 preguntas tipo test + 5 de reserva; cuatro opciones, una correcta.
- 90 minutos. Cada error resta 1/3 de acierto; los blancos no restan.
- Nota de 0 a 50; aprobado con 25 (la puntuación directa mínima la fija cada año la Comisión).
- 58 temas en 6 bloques: I Organización del Estado y AP (11), II Unión Europea (6), III Políticas
  públicas (10), IV Derecho administrativo general (13), V Recursos humanos (10), VI Gestión
  financiera y Seguridad Social (8).
- Texto de los temas: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-26262 (Anexo VII).
- Legislación aplicable: la vigente en la fecha del examen (base común 11.1).

## Reparto de modelos
`redactor-preguntas` y `revisor-preguntas`: Opus. `programador`: Sonnet. `buscador`: Haiku.
La sesión principal solo coordina.

## Fases
0. CLAUDE.md con pendientes, plan y confirmación del usuario.
1. Exámenes reales: se leen de /examenes (los sube el usuario; el INAP bloquea descargas
   automáticas y no se salta).
2. Calibración (Opus): media de preguntas por bloque y tema, tipo de pregunta predominante
   (literal, plazos y cifras, órganos competentes, conceptos) y tipo de distractores →
   `datos/calibracion.json` + resumen. Es una estimación, no una regla oficial; la web lo dice.
3. Banco (Opus): ≥ ~40 preguntas por tema en `datos/preguntas.json`, con tema, bloque, enunciado,
   4 opciones, correcta, explicación (1-2 frases) y cita exacta (norma, artículo, enlace al texto
   consolidado del BOE https://www.boe.es/buscar/act.php?id=...). Dificultad y estilo como el
   examen real. Comprobación contra el BOE vigente. Nada derogado. Nada de academias; las oficiales
   del INAP se marcan "oficial". El revisor revisa cada una; con dudas, se descarta. Bloque II:
   TUE y TFUE consolidados de EUR-Lex.
4. Web (Sonnet): estática (HTML/CSS/JS), GitHub Pages, adaptable al móvil, botones grandes.
   Simulacro de 100 + 5 con reparto de calibracion.json, cronómetro de 90 min y penalización 1/3;
   modo práctica por bloque o tema; resultados (nota /50, aciertos, errores, blancos, explicación
   de cada fallo con enlace al BOE, estadísticas por bloque); dos perfiles con progreso en el
   navegador; sin repetir preguntas entre simulacros seguidos mientras queden sin usar.
5. Control de calidad: pruebas automáticas del sorteo, la corrección y la penalización; revisión
   de 50 preguntas al azar contra el BOE e informe de errores antes de publicar.
6. Guía paso a paso para publicar en GitHub Pages.
