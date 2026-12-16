---
id: "025"
title: Todas las botargas en el torneo
type: feature
status: done
risk: low
author: claude
linear: TA-96
depends_on: ["013", "022", "024"]
created: 2026-12-14
updated: 2026-12-15
---

# Todas las botargas en el torneo

## Qué y por qué
Las peleas de la casa muestran la botarga genérica con el uniforme del torneo (TA-91), aunque cada personaje tiene su propia botarga 3D en `~/Documents/Blender`. Los cuatro del torneo (rata, ogro, fontanero y erizo) nunca entraron al repo (024 los dejó fuera "por ahora"). Las otras once solo existen como trajes de la tienda, sin personaje que pelee. El owner quiere que las 15 peleen en el torneo, cada una con su botarga (chat, 2026-12-14).

## Decisiones del owner (chat, 2026-12-14)
- Todas las botargas de `~/Documents/Blender` entran al juego y pelean en el torneo.
- Cada pelea de la casa muestra la botarga de cada personaje. El uniforme queda solo para un personaje sin traje.
- Los cuatro del torneo se venden en la tienda como traje a 7500, el precio que 024 fijó para "botarga de personaje del torneo". Las once que ya estaban siguen a 5000.

## Alcance
- Entra: publicar `rat`, `ogre`, `plumber` y `hedgehog` en `content/models/skins/` con `pack_skins.py`; el campo `model` de `character.json`; las peleas de la casa en vivo y en repetición con el traje de cada lado; los cuatro trajes en la tienda; once personajes nuevos del torneo (uno por traje de la tienda) con su balance.
- No entra: el rediseño de la UI (026) ni cambios en el motor o el protocolo. El server no lee `model`: la web lo resuelve por slug.

## Diseño
- **`model`** (opcional) en `content/characters/<slug>/character.json`: el id de una carpeta de `content/models/skins/`. `crates/content` lo acepta y lo expone (`Character::model`), como `sprites`, sin pasarlo al motor ni a la semilla. El build de la web (`apps/web/vite/fighter-lore.ts`) valida el patrón `[a-z0-9_]{1,40}` y que exista `<model>.glb`: un typo rompe el build.
- **Web.** El módulo `virtual:fighter-lore` exporta además `models` (slug → traje o `null`). `fighterModel(slug)` lo lee. `houseLooks(a, b)` arma los `LookSpecs`: `{ skin }` con traje y el uniforme sin él. `FightHome` lo usa para la pelea en el escenario y `ReplayScreen` para la repetición. `preloadBotargaModel` precarga también el GLB de los trajes.
- **Carga a tiempo.** Dos trajes pesan unos 2 MB, el doble que la base con el uniforme, y con la red lenta del e2e (`home.spec.ts`, "Fast 3G" y CPU ×4) el primer cuadro llegaba después de t = 0. Para evitarlo:
  - `FightHome` precarga los trajes en cuanto se conoce la pelea del escenario, durante la ventana de apuestas.
  - El renderer no baja la botarga base ni sus caras si los dos lados llevan traje.
  - `FightStage` decodifica la botarga antes de que lleguen los eventos (`prepareBotarga`). La toma un solo renderer, y si ninguno la toma se libera.
  - `FightStage` solo reinicia el escenario cuando cambia el valor de `looks` (`lookKey`), no su referencia.
- **Trajes.** `pack_skins.py` baja las texturas a 1024, comprime con `gltfpack` y escribe `skin.json` y `provenance.json` (`chosen_by_owner: 2026-12-14`). Los cuatro pasaron la lista de "¿demasiado parecido?": fieltro cosido, proporciones de botarga y rasgos propios (cola de enchufe, cabeza de tubo, púas de plumero, parches morados).
- **Personajes nuevos.** El agente `game-designer` los escribe con el skill `write-character` a partir de las vistas de cada botarga, y deben pasar `just sim --check` con los 15.

## Fases
1. Los cuatro trajes, `model` y las peleas de la casa vestidas (este PR).
2. Los once personajes nuevos con su `model` y su balance.

Ajustes de la fase 2:
- Los once nuevos, con su traje entre paréntesis:
  - Don Raspado (yeti), Licenciado Melenudo (gorilla), Doña Centrífuga (washer) y Rayitas (ninja).
  - Comandante Pecerín (astronaut), Bachecito (clown), Conde Morado (eggplant) y Don Cuarteado (gnome).
  - Chicloso (goo), Piñatón (pinata) y Don Jerga (mop).
- Cada uno lleva su `model`. Sus rivales forman una red con los cuatro originales, que suman un rival nuevo cada uno.
- Enmienda a RF14 de 003: el plantel ya no tiene tope de 2 a 4. `real_content.rs` exige solo 2 o más.
- Balance con los 15: victorias de 46,5 % a 54,1 % con la semilla por defecto (`just sim --check`), y de 46,9 % a 54,0 % con 100 000 peleas. Ningún cruce sale de 30–70 % en ninguna de las dos corridas (el peor, 31,9 % y 32,8 %), y el 99,8 % de las peleas dura de 45 a 90 s (99,7 % con 100 000).
- La primera versión dejaba 9 cruces fuera de 30–70 % (5 con 100 000 peleas), casi todos de Enchufina o Don Raspado. El owner aprobó suavizarlos antes del merge:
  - Enchufina: más vida, ataque y defensa, menos especial; su mordida deja de ser eléctrica (pasa a "Mordida Exprés") y su apagón pega menos pero sale más seguido.
  - Don Raspado: su charolazo deja de ser de hielo, y gana 5 de velocidad.
  - Ajustes mínimos a Ramón Pelopincho (rayo 75→70), Don Cañerías (ataque 70→65) y Conde Morado (vida 55→60).
- Otros ajustes de diseño: el astronauta y el moco son débiles a lo eléctrico, para que Enchufina no baje de 40 %. Los ataques del gnomo y la piñata no usan el elemento tierra.

## Riesgos
- Peso: cada traje pesa ~1 MB y cada pelea baja dos. La precarga empieza mientras llegan los eventos, como con la botarga base.
- Balance con 15: el simulador puede marcar desbalance o cruces que nunca ocurren. Se corrige en la fase 2 antes de fusionar.

## Pruebas
- [ ] `just check` en verde.
- [ ] `crates/content`: `model` opcional, fuera del spec; `null` es forma inválida.
- [ ] Vitest: `readFighterModels` (patrón, GLB inexistente, sin `character.json`), `fighterModel` y `houseLooks`; todo personaje de `content/` lleva un traje que existe.
- [ ] Manual en `just dev`: una pelea en vivo y una repetición muestran a cada personaje con su botarga.
