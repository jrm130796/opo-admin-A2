# Revisión independiente del piloto (temas 31 y 37)

Fecha: 29/11/2026. Revisor: `revisor-preguntas`.

## Método

- Textos consolidados descargados por el revisor de la API del BOE (BOE-A-2015-10565, Ley 39/2015,
  y BOE-A-2015-10566, Ley 40/2015) en `/tmp/claude-0/revision/`. Todos los artículos citados
  tienen una sola versión, con fecha de vigencia 02/10/2016. No hay modificaciones posteriores.
- Para cada pregunta se ha leído el precepto citado y los que se relacionan con él: arts. 24, 83 y
  86 de la Ley 39/2015 y arts. 26 y 35 de la Ley 40/2015. Con ellos se han buscado otras opciones
  defendibles.
- Anclas: se ha descargado el HTML de `act.php` de las dos leyes. Existen todas las anclas usadas:
  en la Ley 39/2015, a35, a36, a37, a39, a40, a42, a43, a44, a47, a48, a52, a67, a81, a91 y a92;
  en la Ley 40/2015, a32, a33, a34 y a36. No ha hecho falta corregir ninguna url.
- Correspondencia con `datos/temario.json`: el tema 31 trata del acto administrativo (eficacia,
  validez, motivación y notificación) y el tema 37, de la responsabilidad patrimonial y su
  procedimiento. Las 30 preguntas están bien asignadas.
- Incidencia: `datos/preguntas.json` se borró durante la revisión y la sesión principal lo
  regeneró con `gen.py`. Se ha comprobado que el fichero regenerado es idéntico byte a byte a la
  salida del script. La copia del original está en
  `datos/descartes/preguntas_piloto_original.json`.

## Resultado: 26 aceptadas, 3 corregidas, 1 descartada

| id | veredicto | motivo breve |
|---|---|---|
| T31-001 | corregida | La opción marcada es correcta, pero la apertura de información pública (art. 83.1, «podrá acordar») es discrecional y podría encajar en la cláusula general del art. 35.1.i). Se precisa «NO figura **expresamente**». |
| T31-002 | aceptada | Literal del art. 35.1. |
| T31-003 | aceptada | Art. 36.1. Un distractor es demasiado absoluto («sin excepción alguna»). |
| T31-004 | aceptada | Art. 36.2. |
| T31-005 | aceptada | Arts. 37.1 y 37.2. |
| T31-006 | aceptada | Art. 39.1. Pista leve: la correcta es la única con «salvo». |
| T31-007 | aceptada | Art. 39.3. El distractor sancionador no encaja en el art. 39.3 ni en el art. 26.2 de la Ley 40/2015. |
| T31-008 | aceptada | Art. 40.2. |
| T31-009 | aceptada | Art. 42.2. |
| T31-010 | aceptada | Art. 42.2. Buenos distractores numéricos cruzados. |
| T31-011 | aceptada | Art. 43.2: días naturales frente a hábiles. |
| T31-012 | aceptada | Art. 44. Los distractores son las publicaciones facultativas: buen diseño. |
| T31-013 | aceptada | Art. 47.1.b). Los distractores corresponden a los arts. 48.1, 48.2 y 48.3. |
| T31-014 | **descartada** | La opción «nulos de pleno derecho solo si lesionan derechos susceptibles de amparo constitucional» es defendible: un acto con desviación de poder que lesione derechos fundamentales es nulo por el art. 47.1.a). |
| T31-015 | aceptada | Art. 52.3. |
| T37-001 | corregida | La respuesta es correcta. El distractor «funcionamiento normal o caso fortuito» es falso en todo caso, porque el art. 32.1 incluye expresamente el funcionamiento normal. La duda sobre el caso fortuito no afecta a la respuesta. Se aclara la explicación. |
| T37-002 | aceptada | Art. 32.2. |
| T37-003 | aceptada | Art. 32.1, párrafo segundo. |
| T37-004 | aceptada | Art. 32.4. La correcta es la más larga y matizada. |
| T37-005 | aceptada | Art. 33.1. Los distractores salen del art. 33.2: buen diseño. |
| T37-006 | aceptada | Art. 33.3. |
| T37-007 | corregida | Art. 34.1, párrafo segundo. El enunciado no citaba la norma; se añade. |
| T37-008 | aceptada | Art. 34.3. |
| T37-009 | aceptada | Art. 36.2. |
| T37-010 | aceptada | Art. 36.4.a). El plazo de prueba también es de quince días, pero no hay ambigüedad: solo una opción dice quince. |
| T37-011 | aceptada | Art. 67.1. |
| T37-012 | aceptada | Art. 81.2. |
| T37-013 | aceptada | Art. 81.1. El informe del CGPJ (art. 81.3) solo se exige para la Administración de Justicia y no aparece en las opciones. |
| T37-014 | aceptada | Art. 91.3, coherente con el art. 24.1. |
| T37-015 | aceptada | Art. 92. «Con carácter general» deja fuera los casos del art. 32.3 de la Ley 40/2015 y los que fije una ley (Consejo de Ministros). Que el Ministro delegue en el Subsecretario no cambia quién es el órgano competente. |

## Correcciones hechas

En ninguna se ha cambiado la respuesta correcta.

1. **T31-001.** En el enunciado, «NO figura en la relación» pasa a «NO figura expresamente en la
   relación». La explicación añade que la información pública podría quedar comprendida en la
   letra i) del art. 35.1.
2. **T37-001.** La explicación añade «(no el caso fortuito)» tras «solo excluye la fuerza mayor».
3. **T37-007.** En el enunciado se inserta «según el artículo 34.1 de la Ley 40/2015».

## Valoración crítica del conjunto

- **Exactitud.** Es alta. Las 30 respuestas marcadas coinciden con el texto literal vigente y todas
  las citas y anclas son exactas. El único fallo de fondo es un distractor que, combinado con otro
  precepto, se vuelve defendible (T31-014).
- **Nivel.** Es adecuado para un A2, pero algo plano. Casi todo es memoria literal de un solo
  apartado. Solo T31-013, T37-005 y T37-015 obligan a relacionar preceptos, lo cual es lo que
  distingue a un opositor preparado. Ninguna es rebuscada. T31-002 y T31-003 rozan lo trivial.
- **Estilo.** El estilo es homogéneo, con la fórmula «Según el artículo X de la Ley Y…». Si el
  enunciado nombra el artículo, a veces sirve de pista. Los exámenes del INAP no siempre lo hacen,
  y eso está por calibrar cuando haya PDF oficiales.
- **Sesgos de los distractores.**
  - La posición de la correcta está bien repartida: 7, 8, 7 y 7 entre las 29 que quedan.
  - La correcta es la opción más larga en 8 de 29 preguntas (28 %), cerca del azar (25 %).
  - Sí hay un sesgo de «la correcta es la literal y matizada» y «el distractor es absoluto». Se ve
    en T31-003 («sin excepción alguna»), T31-006 (la única con «salvo») y T31-008 y T31-012
    («en todo caso»). Un opositor con técnica de examen acierta estas por descarte.
  - Los mejores distractores son los que salen de apartados vecinos del mismo artículo, como
    T31-012, T31-013, T37-005, T37-010 y T37-012. Ese patrón debería generalizarse.
- **Qué debe cambiar el redactor en la producción a gran escala.**
  1. Comprobar cada distractor contra todo el ordenamiento aplicable, no solo contra el artículo
     citado. Un distractor no debe poder hacerse verdadero combinándolo con otro precepto, como
     pasó en T31-014.
  2. Equilibrar los matices: poner también «salvo» o «en todo caso» en distractores y evitar
     absolutos que delaten la falsa.
  3. Que alrededor de un tercio de las preguntas exija relacionar dos preceptos o aplicar una
     excepción.
  4. No nombrar el artículo en todos los enunciados, en función de la calibración.
  5. En las preguntas de formulación negativa, decir «expresamente» cuando la pregunta trate de
     una lista y exista una cláusula general de cierre.
