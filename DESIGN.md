# DESIGN.md — Café Neblina

> Dirección aprobada: **Dirección B — Imprenta Botánica (v2 · Escaparate Protagonista)**  
> Proyecto: **Café Neblina** — Cafetería física de especialidad en San Cristóbal de las Casas, Chiapas (sin tienda en línea).

---

## 1. Verdad de producto y tono

- **Negocio:** Cafetería física con mesas y barra de café de especialidad de Chiapas en San Cristóbal de las Casas. Sin tienda en línea, sin bolsa ni carrito.
- **Público y tono:** Vecinos, viajeros y personas que trabajan con portátil. Cálido, cercano y contemporáneo.
- **Acciones en primera pantalla:**
  - **Principal:** `Ver el menú` (panel lateral con imágenes ilustradas de todos los productos de la barra y filtro rápido).
  - **Secundaria:** `Cómo llegar` (panel lateral con mapa cartográfico interactivo con identidad serigráfica de Café Neblina: zoom, arrastre y rutas peatonales estimadas desde puntos de San Cristóbal).
- **Datos provisionales:** Logotipo tipográfico, carta, imágenes de muestra, precios, horario, dirección exacta y afirmaciones de servicios (mesas, enchufes, Wi-Fi y patio) están marcados explícitamente como `Provisional`.

---

## 2. Sistema visual y color (Estrategia *Full Palette* sobre papel cálido)

### Superficies y tintas base
- `--paper`: `#F5EFE4` (papel marfil algodón con grano sutil en SVG).
- `--paper-raised`: `#FBF7F0` (superficie de ficha, sello y paneles laterales).
- `--paper-tinted`: `#E9DFD0` (bloques de mapa y acentos neutros).
- `--ink`: `#161412` (tinta carbón de prensa — contraste `16.05:1` sobre `#F5EFE4`).
- `--ink-muted`: `#4A433B` (tostado oscuro — contraste `8.51:1` sobre `#F5EFE4`).

### Tintas serigráficas activas por bebida de la casa (WCAG AA verificado)
1. **Cortado de Niebla** *(Provisional)*
   - `--stage-bg`: `#C9451A` (bermellón barro, contraste `4.52:1` con `#FBF7F0`)
   - `--stage-deep`: `#8E2E0F`
   - `--stamp-ink`: `#1D4ED8`
2. **Tónico de Cafeto** *(Provisional)*
   - `--stage-bg`: `#1B6649` (verde cafetal profundo, contraste `6.46:1` con `#FBF7F0`)
   - `--stage-deep`: `#104430`
   - `--stamp-ink`: `#D49B1A`
3. **Latte de Olla & Piloncillo** *(Provisional)*
   - `--stage-bg`: `#2B2E83` (añil de telar, contraste `10.80:1` con `#FBF7F0`)
   - `--stage-deep`: `#1A1D57`
   - `--stamp-ink`: `#D94E1F`

---

## 3. Tipografía (Licencia SIL OFL vía Google Fonts)

- **Display / Cartelismo:** `Big Shoulders Display` (`800`, `900`) — condensada de alto impacto para el titular integrado en el cartel y nombres de bebidas.
- **Cuerpo y UI:** `Schibsted Grotesk` (`400`, `500`, `600`, `700`) — mínima escala legible en UI ≥ `0.8125rem` (`13px`), eliminando microtextos decorativos.
- **Metadatos, medidas y precios:** `Azeret Mono` (`400`, `500`, `600`) con `font-variant-numeric: tabular-nums`.

---

## 4. Composición sin división convencional

- **Escritorio (`1440×900`):**
  - El **escaparate cromático es el protagonista absoluto** a todo lo ancho dentro de un marco limpio de papel algodón.
  - El titular `<h1>` (`ALTURA, NIEBLA / Y TAZA LENTA.`) vive integrado a escala de cartel dentro del propio lienzo cromático, cruzándose en profundidad con la bebida activa de gran escala (~`420px`) y las dos bebidas laterales.
  - Sello circular tipográfico ampliado (`108×108px`) estampado sobre la esquina superior derecha del cartel, acoplado a la rotación de cada transición.
  - Barra de papel unificada en la base del cartel con el mensaje breve (servicios marcados como provisionales), `Ver el menú`, `Cómo llegar`, selector `01/02/03` y ficha de la bebida activa.
- **Móvil (`390×844`):**
  - Toda la primera pantalla —marca, sello ampliado (`64×64px`), titular integrado, **bebida principal completa**, controles de cambio, ficha y botones `Ver el menú` + `Cómo llegar`— visible sin necesidad de hacer scroll y sin desborde horizontal.

---

## 5. Ilustración serigráfica con volumen y movimiento (CSS + GSAP 3.15.1)

- **Volumen en SVG:** Gradientes direccionales cilíndricos, tramas `<pattern>` de semitono (*halftone*) y achurado cruzado recortadas por `<clipPath>`, brillos especulares de vidrio/cerámica y sombras proyectadas de doble capa.
- **GSAP fijado en `3.15.1`** con verificación SRI `integrity="sha384-3vCAhD+a3BOliP3QqjQINn6ZWiZxoqu0WFxX5ZQZgqekDZuSb1mJBrrLMmu94H8f"`.
- **Animación principal:** Cortina cromática `clip-path`, relevo en arco de las 3 bebidas con inercia secundaria en vapor/guarnición, rotación acoplada `±90°` del sello de Café Neblina, retroceso elástico de motivos botánicos y cruce suave de ficha. Respeto total a `prefers-reduced-motion` vía `gsap.matchMedia()`.
