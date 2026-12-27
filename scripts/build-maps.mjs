import fs from 'node:fs';
import path from 'node:path';

// Tile IDs:
// 1 = coastal grass / restinga (walkable)
// 2 = sunny sand (walkable)
// 3 = wet shoreline (walkable)
// 4 = deep ocean water (SOLID)
// 5 = misty pine forest (SOLID)
// 6 = La Push slate beach (walkable)
// 7 = dark bioluminescent shore (walkable)
// 8 = cobblestone patio / street (walkable)
// 9 = Belle Epoque velvet & gold floor (walkable)
// 10 = wooden pier planks (walkable)
// 11 = cliff rock / stone wall (SOLID)
// 12 = cliff trail / dirt path (walkable)
// 13 = stage wood / backstage floor (walkable)

function makeGrid(w, h, fill) {
  return Array(w * h).fill(fill);
}

function fillRect(grid, w, x0, y0, rw, rh, val) {
  for (let y = y0; y < y0 + rh; y++) {
    for (let x = x0; x < x0 + rw; x++) {
      if (x >= 0 && y >= 0 && x < w && y * w + x < grid.length) {
        grid[y * w + x] = val;
      }
    }
  }
}

function saveMap(filename, zoneId, title, bgm, ambient, w, h, ground, objects) {
  const doc = {
    compressionlevel: -1,
    height: h,
    infinite: false,
    orientation: 'orthogonal',
    renderorder: 'right-down',
    tiledversion: '1.11.0',
    tileheight: 16,
    tilewidth: 16,
    type: 'map',
    version: '1.10',
    width: w,
    properties: [
      { name: 'zoneId', type: 'string', value: zoneId },
      { name: 'title', type: 'string', value: title },
      { name: 'bgm', type: 'string', value: bgm },
      { name: 'ambient', type: 'string', value: ambient },
    ],
    layers: [
      { id: 1, name: 'ground', type: 'tilelayer', width: w, height: h, data: ground },
      { id: 2, name: 'objects', type: 'objectgroup', objects },
    ],
  };
  fs.mkdirSync('content/maps', { recursive: true });
  fs.writeFileSync(path.join('content/maps', filename), JSON.stringify(doc, null, 2));
  console.log(`✓ Generated ${filename} (${w}x${h} = ${ground.length} tiles, ${objects.length} objects)`);
}

function obj(id, name, type, tileX, tileY, props = {}) {
  return {
    id,
    name,
    type,
    x: tileX * 16,
    y: tileY * 16,
    width: 16,
    height: 16,
    properties: Object.entries(props).map(([k, v]) => ({ name: k, value: String(v) })),
  };
}

// 1. ZONA 1: Praia Ensolarada & Clareira da Restinga (30x34)
{
  const w = 30, h = 34;
  const g = makeGrid(w, h, 2);
  fillRect(g, w, 0, 0, w, 9, 1);
  fillRect(g, w, 0, 0, 12, 3, 11);
  fillRect(g, w, 18, 0, 12, 3, 11);
  fillRect(g, w, 12, 0, 6, 9, 12); // Trail north to cliffs
  fillRect(g, w, 19, 4, 9, 8, 1);  // Restinga clearing
  fillRect(g, w, 0, 24, w, 4, 3);  // Wet shoreline
  fillRect(g, w, 0, 28, w, 6, 4);  // Deep ocean
  saveMap('zona1_praia.json', 'zona1', 'Cap. 1 — Praia Ensolarada (12/01)', 'praia_12jan', 'sunny', w, h, g, [
    obj(1, 'spawn_start', 'spawn', 14, 18),
    obj(2, 'save_12jan', 'save_point', 10, 16, { knot: 'z1_save_point', icon: 'star' }),
    obj(3, 'bancada_biotech', 'prop', 18, 17, { sprite: 'bancada_bio', knot: 'z1_bancada_biotech', icon: 'lab' }),
    obj(4, 'canga_convite', 'prop', 12, 20, { sprite: 'canga', knot: 'z1_canga_convite', icon: 'chat' }),
    obj(5, 'rowlet_npc', 'npc', 22, 7, { sprite: 'rowlet', knot: 'z1_rowlet', icon: 'chat' }),
    obj(6, 'pikachu_npc', 'npc', 25, 8, { sprite: 'pikachu', knot: 'z1_pikachu', icon: 'chat' }),
    obj(7, 'eevee_npc', 'npc', 20, 9, { sprite: 'eevee', knot: 'z1_eevee', icon: 'chat' }),
    obj(8, 'soren_npc', 'npc', 14, 8, { sprite: 'soren', knot: 'z1_soren_intro', icon: 'owl' }),
    obj(9, 'gylfie_npc', 'npc', 16, 7, { sprite: 'gylfie', knot: 'z1_gylfie_intro', icon: 'owl' }),
    obj(10, 'ondas_exilio', 'trigger', 14, 26, { knot: 'z1_tentar_fugir_mar', radius: '36' }),
    obj(11, 'to_zona2', 'portal', 14, 1, { targetZone: 'zona2', knot: 'zona2_entrada', gateVar: 'bioprocess_calibrated' }),
  ]);
}

// 2. ZONA 2: Penhasco de Ga'Hoole (28x36)
{
  const w = 28, h = 36;
  const g = makeGrid(w, h, 12);
  fillRect(g, w, 0, 0, 4, h, 11);
  fillRect(g, w, 24, 0, 4, h, 11);
  fillRect(g, w, 4, 0, 20, 4, 4); // Sea vista at north cliff edge
  fillRect(g, w, 4, 4, 20, 2, 11);
  fillRect(g, w, 11, 4, 6, 4, 12); // Flight launch ramp
  fillRect(g, w, 5, 10, 6, 6, 1);
  fillRect(g, w, 17, 12, 6, 6, 1);
  saveMap('zona2_penhasco_gahoole.json', 'zona2', "Cap. 2 — Penhasco de Ga'Hoole", 'gahoole_ventos', 'wind', w, h, g, [
    obj(1, 'spawn_start', 'spawn', 13, 30),
    obj(2, 'ezylryb_npc', 'npc', 8, 20, { sprite: 'ezylryb', knot: 'z2_ezylryb', icon: 'owl' }),
    obj(3, 'gylfie_luneta', 'npc', 19, 22, { sprite: 'gylfie', knot: 'z2_gylfie_luneta', icon: 'owl' }),
    obj(4, 'twilight_owl_npc', 'npc', 14, 14, { sprite: 'twilight_coruja', knot: 'z2_twilight_owl', icon: 'music' }),
    obj(5, 'save_penhasco', 'save_point', 7, 27, { knot: 'z2_save_point', icon: 'star' }),
    obj(6, 'rampa_voo', 'portal', 13, 5, { targetZone: 'zona3', knot: 'z2_rampa_voo', gateVar: 'twilight_owl_befriended' }),
  ]);
}

// 3. ZONA 3: Costa & Floresta de La Push — Treaty Line (36x38)
{
  const w = 36, h = 38;
  const g = makeGrid(w, h, 6);
  fillRect(g, w, 0, 0, w, 7, 5);   // Dense misty pines north
  fillRect(g, w, 0, 7, 6, 18, 5);  // West woods
  fillRect(g, w, 30, 7, 6, 18, 5); // East woods
  fillRect(g, w, 15, 2, 6, 6, 12); // North exit path to Zona 4
  fillRect(g, w, 0, 26, w, 6, 7);  // Dark unlit bioluminescent shore
  fillRect(g, w, 0, 32, w, 6, 4);  // Deep ocean
  saveMap('zona3_lapush.json', 'zona3', 'Cap. 3 — Treaty Line, La Push', 'la_push_lullaby_rain', 'mist', w, h, g, [
    obj(1, 'spawn_start', 'spawn', 18, 18),
    obj(2, 'placa_treaty', 'prop', 14, 15, { sprite: 'placa_treaty', knot: 'z3_treaty_line', icon: 'chat' }),
    obj(3, 'edward_npc', 'npc', 9, 14, { sprite: 'edward', knot: 'z3_edward', icon: 'chat' }),
    obj(4, 'alice_npc', 'npc', 11, 17, { sprite: 'alice', knot: 'z3_alice', icon: 'chat' }),
    obj(5, 'brilho_neblina', 'prop', 7, 10, { sprite: 'brilho_2008', knot: 'z3_brilho_neblina', icon: 'star' }),
    obj(6, 'fogueira_prop', 'prop', 23, 18, { sprite: 'fogueira', knot: 'z3_fogueira', icon: 'chat' }),
    obj(7, 'jacob_npc', 'npc', 21, 17, { sprite: 'jacob', knot: 'z3_jacob', icon: 'chat' }),
    obj(8, 'bella_npc', 'npc', 25, 17, { sprite: 'bella', knot: 'z3_bella', icon: 'chat' }),
    obj(9, 'charlie_npc', 'npc', 24, 21, { sprite: 'charlie', knot: 'z3_charlie', icon: 'chat' }),
    obj(10, 'lagartixa_npc', 'npc', 18, 11, { sprite: 'lagartixa', knot: 'z3_lagartixa', icon: 'camera' }),
    obj(11, 'garrafa_klein_prop', 'prop', 27, 11, { sprite: 'garrafa_klein', knot: 'z3_garrafa_klein', icon: 'chat' }),
    obj(12, 'mare_escura_npc', 'npc', 18, 28, { sprite: 'ezylryb', knot: 'z3_mare_apagada', icon: 'lab' }),
    obj(13, 'to_zona4', 'portal', 17, 2, { targetZone: 'zona4', knot: 'zona4_entrada', gateVar: 'bioprocess_solve' }),
  ]);
}

// 4. ZONA 4: Beco Cidade Baixa & Palco Belle Époque (34x36)
{
  const w = 34, h = 36;
  const g = makeGrid(w, h, 8);
  fillRect(g, w, 0, 0, w, 3, 11);
  fillRect(g, w, 14, 0, 6, 4, 8); // Exit north to Verona
  fillRect(g, w, 6, 6, 22, 11, 13); // Main Stage platform
  fillRect(g, w, 4, 19, 26, 12, 9); // Velvet dance floor
  saveMap('zona4_cidade_baixa_palco.json', 'zona4', 'Cap. 4 — Cidade Baixa & Palco', 'astra_garrafa_klein', 'vitral', w, h, g, [
    obj(1, 'spawn_start', 'spawn', 16, 31),
    obj(2, 'vitral_klein', 'prop', 16, 5, { sprite: 'vitral_klein', knot: 'z4_vitral_klein', icon: 'chat' }),
    obj(3, 'poster_gloria', 'prop', 5, 25, { sprite: 'poster_gloria', knot: 'z4_bar_gloria', icon: 'chat' }),
    obj(4, 'alvaro_npc', 'npc', 10, 11, { sprite: 'alvaro_astra', knot: 'z4_alvaro', icon: 'music' }),
    obj(5, 'isabela_npc', 'npc', 13, 11, { sprite: 'isabela_astra', knot: 'z4_isabela', icon: 'music' }),
    obj(6, 'emily_npc', 'npc', 19, 10, { sprite: 'emily_kokal', knot: 'z4_emily', icon: 'music' }),
    obj(7, 'jennylee_npc', 'npc', 22, 10, { sprite: 'jenny_lee', knot: 'z4_jennylee', icon: 'music' }),
    obj(8, 'theresa_npc', 'npc', 25, 11, { sprite: 'theresa_wayman', knot: 'z4_theresa', icon: 'music' }),
    obj(9, 'stella_npc', 'npc', 21, 7, { sprite: 'stella_mozgawa', knot: 'z4_stella', icon: 'music' }),
    obj(10, 'mesa_som_palco', 'prop', 16, 15, { sprite: 'mesa_som', knot: 'z4_palco_guitar_hero', icon: 'music' }),
    obj(11, 'lagartixa_palco', 'npc', 28, 25, { sprite: 'lagartixa', knot: 'z4_lagartixa_palco', icon: 'camera' }),
    obj(12, 'to_zona5', 'portal', 16, 1, { targetZone: 'zona5', knot: 'zona5_entrada', gateVar: 'played_stage_show' }),
  ]);
}

// 5. ZONA 5: Pátio & Sacada de Verona (30x34)
{
  const w = 30, h = 34;
  const g = makeGrid(w, h, 8);
  fillRect(g, w, 0, 0, w, 4, 11);
  fillRect(g, w, 12, 0, 6, 4, 9); // Gate north to Pier
  fillRect(g, w, 4, 6, 22, 22, 9); // Belle Epoque courtyard
  saveMap('zona5_verona.json', 'zona5', 'Cap. 5 — Sacada de Verona', 'verona_belle_epoque', 'lanterns', w, h, g, [
    obj(1, 'spawn_start', 'spawn', 14, 29),
    obj(2, 'julieta_npc', 'npc', 14, 9, { sprite: 'julieta', knot: 'z5_julieta', icon: 'chat' }),
    obj(3, 'romeu_npc', 'npc', 11, 14, { sprite: 'romeu', knot: 'z5_romeu', icon: 'chat' }),
    obj(4, 'mercuccio_npc', 'npc', 18, 15, { sprite: 'mercuccio', knot: 'z5_mercuccio', icon: 'chat' }),
    obj(5, 'escada_3degraus', 'prop', 16, 11, { sprite: 'escada_madeira', knot: 'z5_escada', icon: 'chat' }),
    obj(6, 'centro_sacada', 'prop', 14, 13, { sprite: 'balcao_pedra', knot: 'z5_encontro_sacada', icon: 'star' }),
    obj(7, 'save_verona', 'save_point', 7, 23, { knot: 'z5_save_point', icon: 'star' }),
    obj(8, 'to_zona6', 'portal', 14, 1, { targetZone: 'zona6', knot: 'zona6_entrada', gateVar: 'verona_rewritten' }),
  ]);
}

// 6. ZONA 6: Grande Píer Estrelado — 12 de Janeiro (38x42)
{
  const w = 38, h = 42;
  const g = makeGrid(w, h, 4); // Surrounded by bioluminescent ocean
  fillRect(g, w, 14, 36, 10, 6, 8); // Entrance stone causeway
  fillRect(g, w, 7, 6, 24, 30, 10); // Wide wooden pier deck
  fillRect(g, w, 14, 2, 10, 5, 10); // Lighthouse tip north
  fillRect(g, w, 24, 18, 6, 10, 13); // Encore stage wing east
  saveMap('zona6_pier.json', 'zona6', 'Cap. 6 — Píer Estrelado (12/01)', 'pier_jam_pelas_maos', 'starlight', w, h, g, [
    obj(1, 'spawn_start', 'spawn', 18, 37),
    obj(2, 'bruno_npc', 'npc', 17, 13, { sprite: 'bruno', knot: 'z6_bruno', icon: 'chat' }),
    obj(3, 'molly_npc', 'npc', 20, 14, { sprite: 'molly', knot: 'z6_molly', icon: 'chat' }),
    obj(4, 'bolo_chefe', 'prop', 18, 17, { sprite: 'bolo_12jan', knot: 'z6_bolo_chefe', icon: 'star' }),
    obj(5, 'presente_1', 'gift', 12, 16, { giftId: '1', knot: 'festa_presente_1', icon: 'gift' }),
    obj(6, 'presente_2', 'gift', 24, 14, { giftId: '2', knot: 'festa_presente_2', icon: 'gift' }),
    obj(7, 'presente_3', 'gift', 12, 22, { giftId: '3', knot: 'festa_presente_3', icon: 'gift' }),
    obj(8, 'presente_4', 'gift', 24, 29, { giftId: '4', knot: 'festa_presente_4', icon: 'gift' }),
    obj(9, 'presente_5', 'gift', 12, 28, { giftId: '5', knot: 'festa_presente_5', icon: 'gift' }),
    obj(10, 'presente_6', 'gift', 18, 11, { giftId: '6', knot: 'festa_presente_6', icon: 'gift' }),
    // Crossovers & Party Guests
    obj(11, 'twilight_crossover', 'npc', 9, 10, { sprite: 'twilight_coruja', knot: 'z6_crossover_twilight', icon: 'chat' }),
    obj(12, 'edward_crossover', 'npc', 11, 10, { sprite: 'edward', knot: 'z6_crossover_twilight', icon: 'chat' }),
    obj(13, 'charlie_crossover', 'npc', 9, 19, { sprite: 'charlie', knot: 'z6_crossover_mentores', icon: 'chat' }),
    obj(14, 'ezylryb_crossover', 'npc', 11, 19, { sprite: 'ezylryb', knot: 'z6_crossover_mentores', icon: 'chat' }),
    obj(15, 'bella_pier', 'npc', 8, 25, { sprite: 'bella', knot: 'z6_bella_jacob', icon: 'chat' }),
    obj(16, 'jacob_pier', 'npc', 10, 26, { sprite: 'jacob', knot: 'z6_bella_jacob', icon: 'chat' }),
    obj(17, 'julieta_pier', 'npc', 9, 31, { sprite: 'julieta', knot: 'z6_verona_alice', icon: 'chat' }),
    obj(18, 'mercuccio_pier', 'npc', 11, 32, { sprite: 'mercuccio', knot: 'z6_verona_alice', icon: 'chat' }),
    obj(19, 'alice_pier', 'npc', 13, 31, { sprite: 'alice', knot: 'z6_verona_alice', icon: 'chat' }),
    obj(20, 'rowlet_pier', 'npc', 22, 9, { sprite: 'rowlet', knot: 'z6_bichinhos', icon: 'chat' }),
    obj(21, 'pikachu_pier', 'npc', 24, 9, { sprite: 'pikachu', knot: 'z6_bichinhos', icon: 'chat' }),
    obj(22, 'eevee_pier', 'npc', 26, 9, { sprite: 'eevee', knot: 'z6_bichinhos', icon: 'chat' }),
    // Encore stage
    obj(23, 'palco_encore', 'prop', 27, 23, { sprite: 'mesa_som', knot: 'z6_palco_encore', icon: 'music' }),
    obj(24, 'emily_pier', 'npc', 25, 20, { sprite: 'emily_kokal', knot: 'z6_bandas_pier', icon: 'music' }),
    obj(25, 'jennylee_pier', 'npc', 28, 20, { sprite: 'jenny_lee', knot: 'z6_bandas_pier', icon: 'music' }),
    obj(26, 'alvaro_pier', 'npc', 26, 26, { sprite: 'alvaro_astra', knot: 'z6_bandas_pier', icon: 'music' }),
    // Future Friends at Lighthouse tip
    obj(27, 'futuro_1', 'npc', 16, 4, { sprite: 'futuro_biotech', knot: 'z6_futuros_amigos', icon: 'chat' }),
    obj(28, 'futuro_2', 'npc', 19, 3, { sprite: 'futuro_show', knot: 'z6_futuros_amigos', icon: 'chat' }),
    obj(29, 'futuro_3', 'npc', 21, 5, { sprite: 'futuro_farol', knot: 'z6_futuros_amigos', icon: 'chat' }),
    // Lagartixa camera & Carta
    obj(30, 'lagartixa_pier', 'npc', 22, 32, { sprite: 'lagartixa', knot: 'z6_lagartixa', icon: 'camera' }),
  ]);
}
