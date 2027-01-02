import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, 'dialogos-e-textos-completos.txt');

const SPEAKER_NAMES = {
  narrador: 'Narrador',
  nathalia: 'Nathália',
  soren: "Soren (Ga'Hoole)",
  ezylryb: 'Ezylryb',
  gylfie: 'Gylfie',
  twilight_coruja: 'Crepúsculo (Corujão Bardo)',
  rowlet: 'Rowlet',
  pikachu: 'Pikachu',
  eevee: 'Eevee',
  bella: 'Bella Swan',
  edward: 'Edward Cullen',
  jacob: 'Jacob Black',
  alice: 'Alice Cullen',
  charlie: 'Charlie Swan',
  alvaro_astra: 'Álvaro (Astra Centauri)',
  isabela_astra: 'Isabela (Astra Centauri)',
  caetano_astra: 'Caetano (Astra Centauri)',
  milena_qeva: 'Milena Vardaramatos (QEVA?)',
  conrad_qeva: 'Conrad Fleck (QEVA?)',
  vitor_qeva: 'Vitor Pires (QEVA?)',
  warpaint_emily: 'Emily Kokal (Warpaint)',
  warpaint_jenny: 'Jenny Lee (Warpaint)',
  warpaint_theresa: 'Theresa Wayman (Warpaint)',
  warpaint_stella: 'Stella Mozgawa (Warpaint)',
  gandalf: 'Gandalf, o Cinzento',
  frodo: 'Frodo Bolseiro',
  sam: 'Samwise Gamgi',
  aragorn: 'Aragorn (Passolargo)',
  legolas: 'Legolas',
  gimli: 'Gimli',
  romeu: 'Romeu',
  julieta: 'Julieta',
  mercuccio: 'Mercúcio',
  lagartixa: 'Lagartixa Diretora',
  plateia: 'Plateia',
  bruno: 'Bruno',
  molly: 'Molly',
};

const CHAPTER_ORDER = [
  { id: 'cap1', title: 'CAPÍTULO 1 — PRAIA ENSOLARADA & RESTINGA (12/01)', match: (k) => k === 'prologo_12jan' || k.startsWith('zona1_') || k.startsWith('z1_') },
  { id: 'cap2', title: "CAPÍTULO 2 — PENHASCO DE GA'HOOLE", match: (k) => k.startsWith('zona2_') || k.startsWith('z2_') },
  { id: 'cap3', title: 'CAPÍTULO 3 — LINHA DO TRATADO, LA PUSH (2008)', match: (k) => k.startsWith('zona3_') || k.startsWith('z3_') },
  { id: 'cap4', title: 'CAPÍTULO 4 — CIDADE BAIXA & PALCO DAS BANDAS', match: (k) => k.startsWith('zona4_') || k.startsWith('z4_') },
  { id: 'cap5', title: 'CAPÍTULO 5 — TERRA-MÉDIA (VALFENDA & CONDADO)', match: (k) => k.startsWith('zona_lotr_') || k.startsWith('z_lotr_') },
  { id: 'cap6', title: 'CAPÍTULO 6 — PÁTIO & SACADA DE VERONA', match: (k) => k.startsWith('zona5_') || k.startsWith('z5_') },
  { id: 'cap7', title: 'CAPÍTULO 7 — GRANDE PÍER ESTRELADO (12/01) & FESTA LIVRE', match: (k) => k.startsWith('zona6_') || k.startsWith('z6_') || k.startsWith('festa_') },
];

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function stripInlineTags(text) {
  return text
    .replace(/<\/?(?:shake|wave|calm|gold|cyan|aside)>/g, '')
    .replace(/#[a-zA-Z_][a-zA-Z0-9_]*(?::[^\s#]+)?/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatSpeaker(id, expr) {
  const name = SPEAKER_NAMES[id] || id;
  if (expr && expr !== 'none') return `${name} (${expr})`;
  return name;
}

function extractRegexAll(text, re) {
  const out = [];
  let m;
  while ((m = re.exec(text)) !== null) out.push(m);
  return out;
}

function collectMapKnotIndex() {
  const mapFiles = [
    'zona1_praia.json',
    'zona2_penhasco_gahoole.json',
    'zona3_lapush.json',
    'zona4_cidade_baixa_palco.json',
    'zona_lotr_terra_media.json',
    'zona5_verona.json',
    'zona6_pier.json',
  ];
  const knotToObjs = new Map();
  const mapsSummary = [];

  for (const file of mapFiles) {
    const full = path.join(ROOT, 'content', 'maps', file);
    if (!fs.existsSync(full)) continue;
    const mJson = JSON.parse(fs.readFileSync(full, 'utf8'));
    const mapProps = Object.fromEntries((mJson.properties || []).map((p) => [p.name, p.value]));
    const objLayer = (mJson.layers || []).find((l) => l.name === 'objects');
    const objs = (objLayer?.objects || []).filter((o) => o.type !== 'spawn');
    mapsSummary.push({ file, title: mapProps.title || mapProps.zoneId || file, bgm: mapProps.bgm || 'none', objs });

    for (const o of objs) {
      const op = Object.fromEntries((o.properties || []).map((p) => [p.name, p.value]));
      if (op.knot) {
        const list = knotToObjs.get(String(op.knot)) || [];
        list.push(`${o.type}:${o.name || op.sprite || 'obj'}@(${o.x},${o.y})`);
        knotToObjs.set(String(op.knot), list);
      }
    }
  }
  return { knotToObjs, mapsSummary };
}

function buildSection1(mapsSummary) {
  const lines = [];
  lines.push('================================================================================');
  lines.push('1. METADADOS, TELA INICIAL, INTERFACE (HUD / BOTÕES), MAPAS & TRILHA SONORA');
  lines.push('================================================================================');

  const html = read('index.html');
  const titleMatch = html.match(/<title>(.*?)<\/title>/);
  const ogTitle = html.match(/property="og:title"\s+content="([^"]+)"/);
  const ogDesc = html.match(/property="og:description"[\s\S]*?content="([^"]+)"/);
  const ogUrl = html.match(/property="og:url"\s+content="([^"]+)"/);
  lines.push(`Título da página: ${titleMatch?.[1] || ''}`);
  lines.push(`OG Title: ${ogTitle?.[1] || ''}`);
  lines.push(`OG Description: ${ogDesc?.[1] || ''}`);
  lines.push(`OG URL: ${ogUrl?.[1] || ''}`);

  const viteCfg = read('vite.config.ts');
  const pwaName = viteCfg.match(/name:\s*'([^']+)'/);
  const pwaShort = viteCfg.match(/short_name:\s*'([^']+)'/);
  const pwaDesc = viteCfg.match(/description:\s*'([^']+)'/);
  lines.push(`PWA Name: ${pwaName?.[1] || ''} | Short: ${pwaShort?.[1] || ''}`);
  lines.push(`PWA Description: ${pwaDesc?.[1] || ''}`);

  lines.push('\n--- Tela Inicial: Balões de Pensamento (src/ui/titleScene.ts) ---');
  const titleTs = read('src/ui/titleScene.ts');
  for (const m of extractRegexAll(titleTs, /label:\s*(["'])(.*?)\1/g)) {
    lines.push(`• Vinheta: ${m[2]}`);
  }

  lines.push('\n--- Botões e Rótulos da Interface (index.html) ---');
  const btnMatches = extractRegexAll(html, /<button[^>]*>([\s\S]*?)<\/button>/g);
  for (const m of btnMatches) {
    const label = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (label) lines.push(`• Botão: ${label}`);
  }
  const ariaMatches = extractRegexAll(html, /aria-label="([^"]+)"/g);
  for (const m of ariaMatches) {
    lines.push(`• Aria-label: ${m[1]}`);
  }

  lines.push('\n--- Objetivos Dinâmicos dos Capítulos (HUD — src/main.ts) ---');
  const mainTs = read('src/main.ts');
  const hintBlock = mainTs.match(/function updateObjectiveHint\(\): void \{([\s\S]*?)\n\}/)?.[1] || '';
  for (const m of extractRegexAll(hintBlock, /(['`])([^'`]+)\1/g)) {
    const val = m[2].trim();
    if (!val.startsWith('zona') && val.includes(' ')) {
      lines.push(`• ${val}`);
    }
  }

  lines.push('\n--- Mapas, Zonas, Portais e Objetos Interativos (content/maps/*.json) ---');
  for (const m of mapsSummary) {
    lines.push(`\n[${m.file}] ${m.title} (BGM: ${m.bgm})`);
    for (const o of m.objs) {
      const op = Object.fromEntries((o.properties || []).map((p) => [p.name, p.value]));
      const parts = [
        o.type,
        o.name ? `"${o.name}"` : null,
        `(${o.x},${o.y})`,
        op.knot ? `knot:${op.knot}` : null,
        op.gateVar ? `gate:${op.gateVar}` : null,
        op.sprite ? `sprite:${op.sprite}` : null,
      ].filter(Boolean);
      lines.push(`  - ${parts.join(' | ')}`);
    }
  }

  lines.push('\n--- Trilha Sonora (public/assets/audio/tracks.json) ---');
  const tracksJson = JSON.parse(read('public/assets/audio/tracks.json'));
  const tracks = tracksJson.tracks || {};
  for (const [id, t] of Object.entries(tracks)) {
    lines.push(`• ${id}: "${t.title}" — ${t.artist}${t.playable ? ' [Tocável no Palco]' : ''}`);
  }

  return lines.join('\n');
}

function parseInkKnots() {
  const ink = read('content/story/drafts/main.ink');
  const rawLines = ink.split(/\r?\n/);
  const knots = [];
  let current = null;

  for (const raw of rawLines) {
    const trimmed = raw.trim();
    const knotMatch = trimmed.match(/^===\s*([a-zA-Z0-9_]+)\s*===$/);
    if (knotMatch) {
      if (current) knots.push(current);
      current = { id: knotMatch[1], lines: [] };
      continue;
    }
    if (current) current.lines.push(raw);
  }
  if (current) knots.push(current);
  return knots;
}

function formatKnotTree(knot, index, linkedObjs) {
  const out = [];
  const objNote = linkedObjs?.length ? ` | Mapa: ${linkedObjs.join(', ')}` : '';
  out.push(`\n--- [${index}] [knot:${knot.id}]${objNote} ---`);

  let currentSpeaker = 'narrador';
  let currentExpr = 'none';
  let braceDepth = 0;
  let choiceIndent = 0;

  const pad = () => '  '.repeat(1 + braceDepth + choiceIndent);

  for (const raw of knot.lines) {
    const leadingSpaces = raw.match(/^(\s*)/)?.[1].length || 0;
    const line = raw.trim();
    if (!line || line.startsWith('//') || line.startsWith('VAR ') || line === '-') continue;

    if (line === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      continue;
    }

    if (line.startsWith('- else')) {
      out.push(`${'  '.repeat(Math.max(1, braceDepth))}[Senão / Repetição]`);
      continue;
    }

    if (line.startsWith('{') && line.endsWith(':')) {
      const cond = line.slice(1, -1).trim();
      out.push(`${pad()}[Condição: ${cond}]`);
      braceDepth++;
      continue;
    }

    const stitchMatch = line.match(/^=\s*([a-zA-Z0-9_]+)$/);
    if (stitchMatch) {
      choiceIndent = 0;
      out.push(`  [Subcena: =${stitchMatch[1]}]`);
      continue;
    }

    if (line.startsWith('+') || line.startsWith('*')) {
      const choiceText = line.replace(/^[*+]+\s*/, '').replace(/[\[\]]/g, '').trim();
      const baseDepth = leadingSpaces >= 4 ? 1 : 0;
      choiceIndent = baseDepth;
      out.push(`${'  '.repeat(1 + braceDepth + baseDepth)}[Escolha] ${choiceText}`);
      choiceIndent = baseDepth + 1;
      currentSpeaker = 'narrador';
      currentExpr = 'none';
      continue;
    }

    if (line.startsWith('~')) {
      const expr = line.slice(1).trim();
      if (/^(?:soren_following|bioprocess_calibrated|bioprocess_solve|twilight_owl_befriended|played_stage_show|lotr_fellowship_sealed|lotr_riddle_solved|verona_rewritten|camera_unlocked|festa_liberada|jacob_wolf_petted|carta_misteriosa_lida|ganhou_palheta_bandas|inspect_|ing_|seen_|gifts_opened|easter_eggs_found|bruno_scare_count|molly_pets|soren_pets)/.test(expr)) {
        out.push(`${pad()}[Estado: ${expr}]`);
      }
      continue;
    }

    if (line.startsWith('->')) {
      const target = line.slice(2).trim();
      if (target === 'END') {
        if (choiceIndent > 0) choiceIndent = Math.max(0, choiceIndent - 1);
      } else {
        out.push(`${pad()}[Vai para -> ${target}]`);
      }
      continue;
    }

    if (line.startsWith('#')) {
      const sp = line.match(/#speaker:([a-zA-Z0-9_]+)/);
      const ex = line.match(/#expr:([a-zA-Z0-9_]+)/);
      if (sp) currentSpeaker = sp[1];
      if (ex) currentExpr = ex[1];
      const cut = line.match(/#cutscene:([a-zA-Z0-9_]+)/);
      const bat = line.match(/#battle:([a-zA-Z0-9_]+)/);
      const mg = line.match(/#minigame:([a-zA-Z0-9_]+)/);
      const ks = line.match(/#keepsake:([a-zA-Z0-9_]+)/);
      const scr = line.match(/#screen:([a-zA-Z0-9_]+)/);
      const bgm = line.match(/#bgm:([a-zA-Z0-9_]+)/);
      const items = [...line.matchAll(/#item:([a-zA-Z0-9_]+)/g)].map((m) => m[1]);
      if (cut) out.push(`${pad()}[Cutscene: ${cut[1]}]`);
      if (bat) out.push(`${pad()}[Batalha: ${bat[1]}]`);
      if (mg) out.push(`${pad()}[Minigame: ${mg[1]}]`);
      if (ks) out.push(`${pad()}[Lembrança: ${ks[1]}]`);
      if (scr) out.push(`${pad()}[Tela: ${scr[1]}]`);
      if (bgm) out.push(`${pad()}[BGM: ${bgm[1]}]`);
      for (const it of items) out.push(`${pad()}[Item entregue: ${it}]`);
      if (!line.replace(/#[a-zA-Z0-9_:]+/g, '').trim()) continue;
    }

    const clean = stripInlineTags(line);
    if (!clean) continue;
    out.push(`${pad()}${formatSpeaker(currentSpeaker, currentExpr)}: ${clean}`);
  }

  return out.join('\n');
}

function buildSection2(knotToObjs) {
  const lines = [];
  lines.push('\n================================================================================');
  lines.push('2. ROTEIRO COMPLETO EM ÁRVORE DE INTERAÇÕES (content/story/drafts/main.ink)');
  lines.push('================================================================================');

  const knots = parseInkKnots();
  const used = new Set();
  let counter = 0;

  for (const ch of CHAPTER_ORDER) {
    const chKnots = knots.filter((k) => !used.has(k.id) && ch.match(k.id));
    if (chKnots.length === 0) continue;
    lines.push(`\n>>> ${ch.title} <<<`);
    for (const k of chKnots) {
      used.add(k.id);
      counter++;
      lines.push(formatKnotTree(k, counter, knotToObjs.get(k.id)));
    }
  }

  const remaining = knots.filter((k) => !used.has(k.id));
  if (remaining.length > 0) {
    lines.push('\n>>> CENAS ADICIONAIS <<<');
    for (const k of remaining) {
      counter++;
      lines.push(formatKnotTree(k, counter, knotToObjs.get(k.id)));
    }
  }

  lines.push(`\n[Total de knots exportados: ${counter}]`);
  return lines.join('\n');
}

function buildSection3() {
  const lines = [];
  lines.push('\n================================================================================');
  lines.push('3. CARTA FINAL DE ANIVERSÁRIO & MODO SOL AAA (content/story/drafts/carta-12-jan.json)');
  lines.push('================================================================================');

  const carta = JSON.parse(read('content/story/drafts/carta-12-jan.json'));
  lines.push(`Selo de cera: ${carta.sealLabel}`);
  lines.push(`Capa — Brasão: ${carta.front.crest}`);
  lines.push(`Capa — Título: ${carta.front.title}`);
  lines.push(`Capa — Subtítulo: ${carta.front.subtitle}`);
  lines.push(`Capa — Selo/Locais: ${carta.front.badge}`);
  lines.push('');
  lines.push(carta.back.salutation);
  for (const p of carta.back.paragraphs) {
    lines.push('');
    lines.push(p);
  }
  lines.push('');
  lines.push(carta.back.closing);
  lines.push(carta.back.signature);
  lines.push('');
  lines.push(carta.back.ps);
  return lines.join('\n');
}

function buildSection4() {
  const lines = [];
  lines.push('\n================================================================================');
  lines.push('4. LEGENDAS DAS LEMBRANÇAS — 7 PRESENTES & 7 FOTOS DO ÁLBUM');
  lines.push('================================================================================');

  const mainTs = read('src/main.ts');
  const capBlock = mainTs.match(/const KEEPSAKE_CAPTIONS: Record<string, string> = \{([\s\S]*?)\};/)?.[1] || '';
  for (const m of extractRegexAll(capBlock, /(\w+):\s*(["'])(.*?)\2,/g)) {
    lines.push(`• ${m[1]}: ${m[3]}`);
  }

  const bioTs = read('src/ui/biopedex.ts');
  lines.push('\n--- Rótulos do Álbum (src/ui/biopedex.ts) ---');
  const photoBlock = bioTs.match(/const PHOTO_LABELS: Record<string, string> = \{([\s\S]*?)\};/)?.[1] || '';
  for (const m of extractRegexAll(photoBlock, /(\w+):\s*(["'])(.*?)\2,/g)) {
    lines.push(`• ${m[1]}: ${m[3]}`);
  }
  lines.push('• Estado bloqueado: 📷 Foto #?? — ??? | Encontre um tripé da Lagartixa Filmes para revelar.');

  return lines.join('\n');
}

function buildSection5() {
  const lines = [];
  lines.push('\n================================================================================');
  lines.push('5. POKÉDEX / CADERNO DE CAMPO (27 ENTRADAS — src/ui/biopedex.ts)');
  lines.push('================================================================================');

  const bioTs = read('src/ui/biopedex.ts');
  const dexBlock = bioTs.match(/const DEX_ENTRIES: DexEntry\[\] = \[([\s\S]*?)\];/)?.[1] || '';
  const entryRegex = /id:\s*'([^']+)'[\s\S]*?num:\s*'([^']+)'[\s\S]*?name:\s*(["'])(.*?)\3[\s\S]*?universe:\s*(["'])(.*?)\5[\s\S]*?desc:\s*(["'])(.*?)\7/g;
  for (const m of extractRegexAll(dexBlock, entryRegex)) {
    lines.push(`• ${m[2]} [${m[1]}] — ${m[4]} [${m[6]}]: ${m[8]}`);
  }
  lines.push('\n• Estado bloqueado: #?? — ??? | Encontre na aventura para registrar.');
  return lines.join('\n');
}

function buildSection6() {
  const lines = [];
  lines.push('\n================================================================================');
  lines.push('6. BATALHAS ESTILO UNDERTALE (FAKE-OUT, 12 ITENS DE MOCHILA & 5 CHEFES)');
  lines.push('================================================================================');

  const battleTs = read('src/battle/battleScene.ts');
  lines.push('--- Interações do Menu Principal & Fake-out "Lutar" -> "Só Olhando" ---');
  lines.push('• Lutar (1º clique): "Você clicou em Lutar... no aniversário?!" | Boss: "Ei! Todo mundo aqui trouxe presente!"');
  lines.push('• Lutar (2º clique): "FITA REBOBINADA! Lutar virou Só Olhando!" | Boss: "Passamos fita crepe nesse botão!"');
  lines.push('• Só Olhando (cliques seguintes): "Você só observa com carinho." | Boss: "Zero violência no dia 12/01!"');
  lines.push('• Celebrar (< 100%): "Falta Sintonia (X%/100%). Use Agir ou Mochila!" | Boss: "Ainda não terminamos nossa cena!"');
  lines.push('• Sintonia 100%: "Sintonia 100%! Toque em Celebrar dourado!"');
  lines.push('• Recomeçar Turno (após 0 HP): "Turno reiniciado! Escolha Agir ou Mochila."');

  lines.push('\n--- Frases de 0 HP (ZERO_HP_QUOTES) ---');
  const zeroBlock = battleTs.match(/const ZERO_HP_QUOTES: Record<BattleKind, string> = \{([\s\S]*?)\};/)?.[1] || '';
  for (const m of extractRegexAll(zeroBlock, /(\w+):\s*'([^']+)'/g)) {
    lines.push(`• ${m[1]}: ${m[2]}`);
  }

  lines.push('\n--- 12 Itens Colecionáveis da Mochila (BATTLE_ITEMS_CATALOG) + Fallback ---');
  const catBlock = battleTs.match(/export const BATTLE_ITEMS_CATALOG: CollectibleBattleItem\[\] = \[([\s\S]*?)\n\];/)?.[1] || '';
  const itemRe = /id:\s*'([^']+)'[\s\S]*?label:\s*(["'])(.*?)\2[\s\S]*?role:\s*'([^']+)'[\s\S]*?gain:\s*(\d+)[\s\S]*?narration:\s*(["'])(.*?)\6[\s\S]*?bossReply:\s*(["'])(.*?)\8/g;
  for (const m of extractRegexAll(catBlock, itemRe)) {
    lines.push(`• [${m[1]}] ${m[3]} (${m[4]}, +${m[5]}%): ${m[7]} | Resposta: ${m[9]}`);
  }
  const fbBlock = battleTs.match(/const FALLBACK_BATTLE_ITEM: CollectibleBattleItem = \{([\s\S]*?)\n\};/)?.[1] || '';
  const fbM = fbBlock.match(/id:\s*'([^']+)'[\s\S]*?label:\s*(["'])(.*?)\2[\s\S]*?narration:\s*(["'])(.*?)\4[\s\S]*?bossReply:\s*(["'])(.*?)\6/);
  if (fbM) {
    lines.push(`• [${fbM[1]} (fallback)] ${fbM[3]}: ${fbM[5]} | Resposta: ${fbM[7]}`);
  }

  const bossesBlock = battleTs.match(/const BOSSES: Record<BattleKind, BossConfig> = \{([\s\S]*?)\n\};/)?.[1] || '';
  const bossChunks = bossesBlock.split(/\n  (\w+): \{/);
  for (let i = 1; i < bossChunks.length; i += 2) {
    const id = bossChunks[i];
    const body = bossChunks[i + 1];
    const title = body.match(/title:\s*'([^']+)'/)?.[1] || id;
    const meter = body.match(/meterLabel:\s*'([^']+)'/)?.[1] || '';
    const mercy = body.match(/mercyLine:\s*(["'])(.*?)\1/)?.[2] || '';
    lines.push(`\n[Batalha: ${id}] ${title} (Barra: ${meter})`);

    const actsBody = body.match(/acts:\s*\[([\s\S]*?)\],/)?.[1] || '';
    for (const m of extractRegexAll(actsBody, /label:\s*(["'])(.*?)\1[\s\S]*?narration:\s*(["'])(.*?)\3[\s\S]*?bossReply:\s*(["'])(.*?)\5/g)) {
      lines.push(`  • Agir "${m[2]}" -> ${m[4]} | Resposta: ${m[6]}`);
    }

    const itemsBody = body.match(/items:\s*\[([\s\S]*?)\],/)?.[1] || '';
    for (const m of extractRegexAll(itemsBody, /label:\s*(["'])(.*?)\1[\s\S]*?narration:\s*(["'])(.*?)\3[\s\S]*?bossReply:\s*(["'])(.*?)\5/g)) {
      lines.push(`  • Mochila "${m[2]}" -> ${m[4]} | Resposta: ${m[6]}`);
    }

    lines.push(`  • Celebrar (100%): ${mercy}`);
  }

  return lines.join('\n');
}

function buildSection7() {
  const lines = [];
  lines.push('\n================================================================================');
  lines.push('7. TEXTOS E FEEDBACKS DOS 4 MINIGAMES');
  lines.push('================================================================================');

  const files = [
    ['Mesa de Praia — Mar Brilhante', 'src/minigames/biotechLabGame.ts'],
    ["Voo Noturno de Ga'Hoole & Bico de Metal", 'src/minigames/owlFlightGame.ts'],
    ['Palco Guitar Hero / Modo Dança', 'src/minigames/guitarHeroGame.ts'],
    ['Visor — Lagartixa Filmes', 'src/minigames/geckoPhotoGame.ts'],
  ];

  for (const [label, rel] of files) {
    lines.push(`\n--- ${label} (${rel}) ---`);
    const src = read(rel);
    const found = new Set();
    for (const m of extractRegexAll(src, /(?:fillText\(|drawBtn\([^,]+,[^,]+,\s*|label:\s*|feedbackText\s*=\s*)(?:`([^`]+)`|'([^']+)')/g)) {
      const text = (m[1] || m[2] || '').trim();
      if (text && !found.has(text)) {
        found.add(text);
        lines.push(`• ${text}`);
      }
    }
  }

  return lines.join('\n');
}

const { knotToObjs, mapsSummary } = collectMapKnotIndex();

const fullText = [
  'QUANDO O MAR ACENDE — 12 DE JANEIRO',
  'COMPILADO COMPLETO DE INTERAÇÕES, DIÁLOGOS E TEXTOS PARA REVISÃO',
  `Gerado em: ${new Date().toISOString()}`,
  '',
  buildSection1(mapsSummary),
  buildSection2(knotToObjs),
  buildSection3(),
  buildSection4(),
  buildSection5(),
  buildSection6(),
  buildSection7(),
  '',
].join('\n');

fs.writeFileSync(OUT_PATH, fullText, 'utf8');
const lineCount = fullText.split(/\r?\n/).length;
console.log(`✓ Exported ${path.basename(OUT_PATH)} (${lineCount} lines, ${(Buffer.byteLength(fullText) / 1024).toFixed(1)} KB)`);
