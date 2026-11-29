# Formato de los datos (contrato entre redactor y web)

## datos/temario.json
```json
{ "fuente": "BOE-A-2025-26262, Anexo VII",
  "bloques": [ { "id": "I", "nombre": "...", "temas": [ { "id": 1, "titulo": "..." } ] } ] }
```
`id` de tema: número correlativo del 1 al 58 en el orden del Anexo VII.

## datos/preguntas.json
Lista de objetos:
```json
{ "id": "T27-001",
  "bloque": "IV", "tema": 27,
  "enunciado": "...",
  "opciones": ["a", "b", "c", "d"],
  "correcta": 2,
  "explicacion": "Una o dos frases.",
  "cita": { "norma": "Ley 39/2015, de 1 de octubre, ...", "articulo": "art. 21.3",
            "boe_id": "BOE-A-2015-10565",
            "url": "https://www.boe.es/buscar/act.php?id=BOE-A-2015-10565#a21" },
  "tipo": "literal | plazo_cifra | organo | concepto",
  "origen": "propia | oficial",
  "estado": "prueba | piloto_sin_calibrar | revisada",
  "fecha_verificacion": "2026-11-29" }
```
`correcta` es el índice 0-3 dentro de `opciones`. La web baraja el orden de las opciones al
mostrarlas. Las preguntas con `estado` distinto de `revisada` se marcan en la web como "PRUEBA".

## datos/calibracion.json
```json
{ "provisional": true,
  "nota": "Estimación a partir de exámenes reales; no es una regla oficial.",
  "preguntas_por_bloque": { "I": 0, "II": 0, "III": 0, "IV": 0, "V": 0, "VI": 0 },
  "preguntas_por_tema": { "1": 0 } }
```
Mientras `provisional` sea true, el reparto por bloque es proporcional al número de temas.
