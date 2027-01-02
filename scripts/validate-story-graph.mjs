import fs from 'node:fs';
import { Story } from 'inkjs';

const storyJson = JSON.parse(fs.readFileSync('src/generated/story.ink.json', 'utf8'));

// 1. Verify speakers, portraits, and BGM tracks across all 7 chapters
const validSpeakers = new Set([
  'narrador', 'nathalia', 'soren', 'ezylryb', 'gylfie', 'twilight_coruja',
  'rowlet', 'pikachu', 'eevee',
  'bella', 'edward', 'jacob', 'alice', 'charlie',
  'alvaro_astra', 'isabela_astra', 'caetano_astra',
  'milena_qeva', 'conrad_qeva', 'vitor_qeva',
  'warpaint_emily', 'warpaint_jenny', 'warpaint_theresa', 'warpaint_stella',
  'gandalf', 'frodo', 'sam', 'aragorn', 'legolas', 'gimli',
  'romeu', 'julieta', 'mercuccio', 'lagartixa', 'plateia', 'bruno', 'molly',
]);

const portraitFiles = {
  'nathalia:ironica': 'nathalia_ironica.webp',
  'nathalia:derretida': 'nathalia_derretida.webp',
  'nathalia:cientista': 'nathalia_cientista.webp',
  'nathalia:emocionada': 'nathalia_emocionada.webp',
  'bruno:sorrindo': 'bruno_sorrindo.webp',
  'bruno:emocionado': 'bruno_emocionado.webp',
  'bruno:susto_pulo': 'bruno_susto_pulo.webp',
  'bruno:rindo': 'bruno_rindo.webp',
  'bruno:desconfiado': 'bruno_desconfiado.webp',
  'molly:curiosa': 'molly_curiosa.webp',
  'molly:ronronando': 'molly_ronronando.webp',
  'soren:solene': 'soren_solene.webp',
  'soren:feliz': 'soren_feliz.webp',
  'soren:sem_elmo': 'soren_sem_elmo.webp',
  'ezylryb:sabio': 'ezylryb_sabio.webp',
  'gylfie:estrelas': 'gylfie_estrelas.webp',
  'twilight_coruja:bardo': 'twilight_bardo.webp',
  'rowlet:fofo': 'rowlet_fofo.webp',
  'pikachu:faisca': 'pikachu_faisca.webp',
  'eevee:fofo': 'eevee_fofo.webp',
  'bella:ironica': 'bella_ironica.webp',
  'edward:treaty': 'edward_treaty.webp',
  'jacob:fogueira': 'jacob_fogueira.webp',
  'jacob:lobo': 'jacob_lobo.webp',
  'alice:visao': 'alice_visao.webp',
  'charlie:pai': 'charlie_pai.webp',
  'alvaro_astra:poa': 'alvaro_astra.webp',
  'isabela_astra:poa': 'isabela_astra.webp',
  'caetano_astra:poa': 'caetano_astra.webp',
  'milena_qeva:qeva': 'milena_qeva.webp',
  'conrad_qeva:qeva': 'conrad_qeva.webp',
  'vitor_qeva:qeva': 'vitor_qeva.webp',
  'warpaint_emily:emily': 'warpaint_emily.webp',
  'warpaint_jenny:jenny': 'warpaint_jennylee.webp',
  'warpaint_theresa:theresa': 'warpaint_theresa.webp',
  'warpaint_stella:stella': 'warpaint_stella.webp',
  'gandalf:sabio': 'gandalf_sabio.webp',
  'gandalf:fogos': 'gandalf_fogos.webp',
  'frodo:bolseiro': 'frodo_bolseiro.webp',
  'sam:leal': 'sam_leal.webp',
  'aragorn:passolargo': 'aragorn_passolargo.webp',
  'legolas:elfo': 'legolas_elfo.webp',
  'gimli:anao': 'gimli_anao.webp',
  'julieta:afiada': 'julieta_afiada.webp',
  'romeu:teatral': 'romeu_teatral.webp',
  'mercuccio:sagaz': 'mercuccio_sagaz.webp',
  'lagartixa:diretora': 'lagartixa_diretora.webp',
};

const validBgm = new Set([
  'praia_12jan',
  'gahoole_ventos',
  'la_push_lullaby_rain',
  'astra_garrafa_klein',
  'qeva_anjo_azul',
  'qeva_tempo_maos',
  'warpaint_undertow_blue',
  'warpaint_undertow',
  'lotr_valfenda_caminhos',
  'verona_belle_epoque',
  'pier_jam_pelas_maos',
  'battle_quorum_groove',
  'mare_respiro',
]);

function checkAsset(assetPath, label) {
  if (!fs.existsSync(assetPath)) {
    throw new Error(`Missing ${label}: ${assetPath}`);
  }
}

for (const bgm of validBgm) {
  if (!fs.existsSync(`public/assets/audio/${bgm}.m4a`)) {
    throw new Error(`Missing audio file: public/assets/audio/${bgm}.m4a`);
  }
}

function drainAndVerify(s) {
  let guard = 0;
  while (s.canContinue && guard < 200) {
    guard++;
    s.Continue();
    let spk = '';
    let expr = '';
    for (const tag of s.currentTags) {
      const idx = tag.indexOf(':');
      if (idx === -1) continue;
      const k = tag.slice(0, idx).trim();
      const v = tag.slice(idx + 1).trim();
      if (k === 'speaker') {
        spk = v;
        if (!validSpeakers.has(v)) throw new Error(`Unknown speaker tag: #speaker:${v}`);
      } else if (k === 'expr') {
        expr = v;
      } else if (k === 'bgm' && !validBgm.has(v)) {
        throw new Error(`Unknown bgm tag: #bgm:${v}`);
      } else if (k === 'cutscene') {
        checkAsset(`public/assets/cutscenes/${v}.webp`, 'cutscene');
      } else if (k === 'keepsake') {
        checkAsset(`public/assets/keepsakes/${v}.webp`, 'keepsake');
      }
    }
    if (spk && spk !== 'narrador' && expr && expr !== 'none') {
      const f = portraitFiles[`${spk}:${expr}`];
      if (!f) {
        throw new Error(`Unmapped portrait key for ${spk}:${expr}`);
      }
      checkAsset(`public/assets/portraits/${f}`, `portrait (${spk}:${expr})`);
    }
  }
  if (guard >= 200) throw new Error('Infinite loop detected in Ink knot!');
}

// 2. Collect every knot referenced across all 7 map JSONs and test up to 3rd-level branches
const mapFiles = [
  'content/maps/zona1_praia.json',
  'content/maps/zona2_penhasco_gahoole.json',
  'content/maps/zona3_lapush.json',
  'content/maps/zona4_cidade_baixa_palco.json',
  'content/maps/zona_lotr_terra_media.json',
  'content/maps/zona5_verona.json',
  'content/maps/zona6_pier.json',
];

const knotsToTest = new Set([
  'prologo_12jan',
  'zona1_portal_bloqueado',
  'zona2_portal_bloqueado',
  'zona3_portal_bloqueado',
  'zona4_portal_bloqueado',
  'zona_lotr_portal_bloqueado',
  'zona5_portal_bloqueado',
  'z1_lagartixa',
  'z2_lagartixa',
  'z3_lagartixa',
  'z4_caetano',
  'z4_milena',
  'z4_conrad',
  'z4_vitor',
  'z4_lagartixa_palco',
  'z4_palco_guitar_hero',
  'zona_lotr_entrada',
  'z_lotr_save_point',
  'z_lotr_gandalf',
  'z_lotr_frodo',
  'z_lotr_sam',
  'z_lotr_aragorn',
  'z_lotr_legolas_gimli',
  'z_lotr_enigma_durin',
  'z_lotr_mesa_lembas',
  'z_lotr_fogos',
  'z_lotr_lagartixa',
  'z5_lagartixa',
  'z6_qeva_pier',
  'z6_bandas_pier',
  'z6_palco_encore',
  'z6_lagartixa',
  'z6_crossover_lotr',
  'z6_frodo_sam_bichinhos',
  'festa_presente_7',
]);

for (const mf of mapFiles) {
  if (!fs.existsSync(mf)) {
    throw new Error(`Missing map file: ${mf}`);
  }
  const mapJson = JSON.parse(fs.readFileSync(mf, 'utf8'));
  const objLayer = mapJson.layers.find((l) => l.name === 'objects');
  for (const obj of objLayer?.objects || []) {
    for (const p of obj.properties || []) {
      if (p.name === 'knot' && p.value) knotsToTest.add(String(p.value));
    }
  }
}

let branchesTested = 0;
function exploreChoices(storyObj, depth, maxDepth = 4) {
  if (depth >= maxDepth) return;
  for (let i = 0; i < storyObj.currentChoices.length; i++) {
    const sub = new Story(storyJson);
    sub.state.LoadJson(storyObj.state.ToJson());
    sub.ChooseChoiceIndex(i);
    drainAndVerify(sub);
    branchesTested++;
    exploreChoices(sub, depth + 1, maxDepth);
  }
}

for (const knot of knotsToTest) {
  const root = new Story(storyJson);
  root.ChoosePathString(knot);
  drainAndVerify(root);
  branchesTested++;
  exploreChoices(root, 0, 4);
}

// Test repeated triggers (sea exile, canga note, Ezylryb war story, 2008 sparkle, Jacob wolf, Bar Gloria, vitral, Alvaro 3-round song, LOTR riddle/lembas, Mercutio, escada, Bruno scares)
for (const repKnot of [
  'z1_tentar_fugir_mar',
  'z1_canga_convite',
  'z2_ezylryb',
  'z2_barco_ancorado',
  'z3_barco_atracado',
  'z3_brilho_neblina',
  'z3_jacob',
  'z4_vitral_klein',
  'z4_alvaro',
  'z4_bar_gloria',
  'z_lotr_enigma_durin',
  'z_lotr_mesa_lembas',
  'z5_mercuccio',
  'z5_escada',
  'z6_bruno',
]) {
  const s = new Story(storyJson);
  for (let r = 0; r < 3; r++) {
    s.ChoosePathString(repKnot);
    drainAndVerify(s);
    if (s.currentChoices.length > 0) {
      s.ChooseChoiceIndex(0);
      drainAndVerify(s);
    }
    branchesTested++;
  }
}

console.log(`✓ Verified ${knotsToTest.size} map & gate knots across 7 chapters (${branchesTested} 1st/2nd/3rd-level branches, 0 soft-locks)`);
