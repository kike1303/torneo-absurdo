---
id: "026"
title: UI de videojuego
type: feature
status: approved
risk: medium
author: claude
linear: TA-97
depends_on: ["025"]
created: 2026-12-14
updated: 2026-12-14
---

# UI de videojuego

## Qué y por qué
La web usa todavía la paleta neutra provisional de ADR-0009 y se ve como un documento: títulos, tarjetas grises y enlaces. El owner la probó como usuario nuevo y quiere que se sienta como un videojuego (chat, 2026-12-14). Existe una propuesta en Claude Design que nunca se aplicó ("Torneo Absurdo — Propuesta UI", 2026-11-08). Trae la identidad visual (tema Noche y tema Fieltro), la arena con HUD, las apuestas, el acceso, los peleadores, los rankings, las repeticiones y la cuenta. Es anterior a la botarga propia, el PvP, la tienda y los amigos, así que esas pantallas se diseñan aquí con el mismo lenguaje.

## Decisiones del owner (chat, 2026-12-14)
- Se aplica la propuesta de Claude Design, con libertad para ajustar lo que haga falta aunque no esté en el diseño.
- El alcance es todo lo de videojuego: arena a pantalla completa con HUD, menús y navegación de juego, botones gruesos, transiciones y animaciones, pantallas nuevas con el mismo estilo y un lobby 3D con la botarga del jugador. El sonido va en su propia feature (027).
- Tema Noche por defecto y Fieltro como alternativa con el selector; se respeta la preferencia guardada.

## Alcance
- Entra: tokens, tipografía y primitivas nuevas; el armazón de juego (barra superior con saldo y barra de pestañas en móvil, navegación superior en escritorio); todas las rutas públicas y de usuario; la ruta nueva `/fighters` con el plantel de 15 y su ficha; transiciones de página; `/dev/components` al día.
- No entra: el motor, el protocolo, el server (salvo que una pantalla necesite un dato que hoy no expone, que se anota aquí antes), el sonido (027) y los tipos de cuerpo.

## Diseño
**Identidad** (de `project/ds/torneo-absurdo/tokens.json` del diseño):
- Noche: fondo `#161320`, tarjetas `#1F1B2B`, elevados `#2A2538`, tinta `#F7F1E6`. Fieltro: `#F6EFE3`, `#FFFCF6`, `#ECE3D4`, tinta `#1E1A2A`.
- Acentos con su versión de texto AA:
  - `brand`: naranja botarga, para la acción principal.
  - `coin`: dorado, para las monedas.
  - `live`: coral, para lo que está en vivo, el daño y las pérdidas.
  - `win`: verde azulado, para victorias y ganancias.
  - `plum`: ciruela, para el narrador.
- El texto sobre un acento siempre es tinta, nunca blanco. La excepción es `plum` en Fieltro: la tinta no llega a AA sobre ese ciruela, así que va color papel (`on-plum`).
- Bricolage Grotesque 800 para títulos, nombres y cifras (`tabular-nums`), e Inter 400–700 para el texto. Ambas autoalojadas con `@fontsource-variable` (ADR-0009 D8).
- Radios de 8, 12, 16 y 20 px. Sin sombras en las tarjetas: se separan con la **costura**, un borde discontinuo de 1,5 px que recuerda el hilo de las botargas.
- Cada peleador tiene un color de identidad (`fighter-<slug>`) para su barra de vida y su lado.

**Tokens.** `tokens.css` mapea esa paleta sobre los tokens semánticos de shadcn que ya existen (`--background`, `--primary`…) y agrega `--brand`, `--coin`, `--live`, `--win` y `--plum` con sus `-text` y `on-`. `tokens.test.ts` verifica los pares de contraste de los dos temas.

**Sensación de juego:**
- Botón primario grueso (56 px) con un "hundimiento" al presionar.
- Entradas escalonadas de tarjetas y transiciones entre páginas con la View Transitions API.
- Contadores que ruedan al cambiar (saldo, bolsa).
- Pantalla VS antes de una pelea y KO o victoria a pantalla completa con lluvia de monedas al cobrar.
- Todo se apaga con `prefers-reduced-motion` y con la preferencia "Menos movimiento".

**Arena.** El escenario 3D ocupa el ancho de la pantalla, y el HUD va encima del canvas: nombres, vida con el color del peleador, reloj y etiqueta EN VIVO o APUESTAS ABIERTAS. Debajo van el narrador, la bolsa, la apuesta y la siguiente pelea. En escritorio, la arena va a la izquierda y la columna de apuestas a la derecha.

**Pantallas nuevas en el mismo lenguaje:**
- `/botarga`: el vestidor y lobby 3D. La botarga del jugador gira en idle en un pedestal, con nivel, XP y las pestañas build, vestuario y estilo.
- PvP con pantalla VS.
- Tienda como vitrina con vista 3D del traje.
- Amigos y torneos con bracket.
- `/fighters`: tarjetas con retrato, récord y la ficha de cada peleador, con stats en barras, habilidades y lore.

## Fases
Cada fase es un PR con `just check` en verde, capturas en móvil (375 px) y escritorio en los dos temas, y el e2e local.
1. Fundación: tokens, fuentes, primitivas (botón, tarjeta con costura, badge de estado, píldora de saldo, contador) y el armazón de juego con su navegación.
2. Arena y apuestas: HUD sobre el escenario, panel de apuesta, VS y resultado.
3. Peleadores: `/fighters` y su ficha, rankings y repeticiones.
4. Tu botarga: lobby y vestidor 3D, PvP, tienda, amigos y torneos.
5. Acceso y cuenta: login, bienvenida, onboarding, cuenta y preferencias.

## Riesgos
- Contraste: los acentos pasan AA solo en sus versiones de texto. El test de tokens lo hace cumplir.
- Rendimiento: las transiciones y los contadores no deben tirar los fps de la arena (60 fps en un celular medio). Se anima solo `transform` y `opacity`.
- e2e: cambian textos y estructura. Los `data-testid` se conservan.

## Pruebas
- [ ] `just check` en verde en cada fase.
- [ ] `tokens.test.ts`: contraste AA de cada par en Noche y Fieltro.
- [ ] `just e2e` local con su resultado en cada PR.
- [ ] Capturas a 375 px y en escritorio, en los dos temas.
