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
  twilight_coruja: 'Twilight (Corujão Bardo)',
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
  futuro_amigo: 'Futuros Amigos',
  bruno: 'Bruno',
  molly: 'Molly',
};

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function stripInlineTags(text) {
  return text
    .replace(/<\/?(?:shake|wave|calm|gold|cyan)>/g, '')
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

function buildSection1() {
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

  lines.push('\n--- Objetivos dos Capítulos (HUD — src/main.ts) ---');
  const mainTs = read('src/main.ts');
  const hintBlock = mainTs.match(/function updateObjectiveHint\(\): void \{([\s\S]*?)\n\}/)?.[1] || '';
  for (const m of extractRegexAll(hintBlock, /'([^']+)'/g)) {
    if (!m[1].startsWith('zona') && !m[1].includes('_')) {
      lines.push(`• ${m[1]}`);
    }
  }

  lines.push('\n--- Mapas, Zonas e Objetos Interativos (content/maps/*.json) ---');
  const mapDir = path.join(ROOT, 'content', 'maps');
  for (const file of fs.readdirSync(mapDir).filter((f) => f.endsWith('.json')).sort()) {
    const mJson = JSON.parse(fs.readFileSync(path.join(mapDir, file), 'utf8'));
    const mapProps = Object.fromEntries((mJson.properties || []).map((p) => [p.name, p.value]));
    lines.push(`\n[${file}] ${mapProps.title || mapProps.zoneId || file} (BGM: ${mapProps.bgm || 'none'})`);
    const objLayer = (mJson.layers || []).find((l) => l.name === 'objects');
    const objs = (objLayer?.objects || []).filter((o) => o.type !== 'spawn');
    for (const o of objs) {
      const op = Object.fromEntries((o.properties || []).map((p) => [p.name, p.value]));
      const parts = [o.type, o.name ? `"${o.name}"` : null, op.knot ? `knot:${op.knot}` : null].filter(Boolean);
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

function buildSection2() {
  const lines = [];
  lines.push('\n================================================================================');
  lines.push('2. ROTEIRO COMPLETO & TODOS OS DIÁLOGOS DOS 7 CAPÍTULOS (content/story/drafts/main.ink)');
  lines.push('================================================================================');

  const ink = read('content/story/drafts/main.ink');
  const rawLines = ink.split(/\r?\n/);

  let currentSpeaker = 'narrador';
  let currentExpr = 'none';
  let knotCount = 0;

  for (const raw of rawLines) {
    const line = raw.trim();
    if (!line || line.startsWith('//') || line.startsWith('VAR ') || line.startsWith('->')) continue;
    if (line.startsWith('~')) continue;

    const knotMatch = line.match(/^===\s*([a-zA-Z0-9_]+)\s*===$/);
    if (knotMatch) {
      knotCount++;
      lines.push(`\n--- [${knotCount}] CENA: ${knotMatch[1]} ---`);
      currentSpeaker = 'narrador';
      currentExpr = 'none';
      continue;
    }

    const stitchMatch = line.match(/^=\s*([a-zA-Z0-9_]+)$/);
    if (stitchMatch) {
      lines.push(`  [Subcena: ${stitchMatch[1]}]`);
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
      if (cut) lines.push(`  [Cutscene: ${cut[1]}]`);
      if (bat) lines.push(`  [Batalha: ${bat[1]}]`);
      if (mg) lines.push(`  [Minigame: ${mg[1]}]`);
      if (ks) lines.push(`  [Lembrança: ${ks[1]}]`);
      continue;
    }

    if (line.startsWith('*') || line.startsWith('+')) {
      const choiceText = line.replace(/^[*+]+\s*/, '').replace(/[\[\]]/g, '').trim();
      lines.push(`  [Escolha] ${choiceText}`);
      continue;
    }

    if (line.startsWith('{') || line === '}' || line.startsWith('- else')) continue;

    const clean = stripInlineTags(line);
    if (!clean) continue;
    lines.push(`  ${formatSpeaker(currentSpeaker, currentExpr)}: ${clean}`);
  }

  lines.push(`\n[Total de knots no roteiro: ${knotCount}]`);
  return lines.join('\n');
}

function buildSection3() {
  const lines = [];
  lines.push('\n================================================================================');
  lines.push('3. CARTA FINAL DE ANIVERSÁRIO (content/story/drafts/carta-12-jan.json)');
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
  lines.push('\n--- Rótulos do Álbum e Filtros (src/ui/biopedex.ts) ---');
  const photoBlock = bioTs.match(/const PHOTO_LABELS: Record<string, string> = \{([\s\S]*?)\};/)?.[1] || '';
  for (const m of extractRegexAll(photoBlock, /(\w+):\s*(["'])(.*?)\2,/g)) {
    lines.push(`• ${m[1]}: ${m[3]}`);
  }
  const filterBlock = bioTs.match(/const FILTER_LABELS: Record<PhotoFilterId, string> = \{([\s\S]*?)\};/)?.[1] || '';
  for (const m of extractRegexAll(filterBlock, /(\w+):\s*'([^']+)'/g)) {
    lines.push(`• Filtro ${m[1]}: ${m[2]}`);
  }

  return lines.join('\n');
}

function buildSection5() {
  const lines = [];
  lines.push('\n================================================================================');
  lines.push('5. POKÉDEX / CADERNO DE CAMPO (27 ENTRADAS & ABAS — src/ui/biopedex.ts)');
  lines.push('================================================================================');

  const bioTs = read('src/ui/biopedex.ts');
  const dexBlock = bioTs.match(/const DEX_ENTRIES: DexEntry\[\] = \[([\s\S]*?)\];/)?.[1] || '';
  const entryRegex = /num:\s*'([^']+)'[\s\S]*?name:\s*(["'])(.*?)\2[\s\S]*?universe:\s*(["'])(.*?)\4[\s\S]*?desc:\s*(["'])(.*?)\6/g;
  for (const m of extractRegexAll(dexBlock, entryRegex)) {
    lines.push(`• ${m[1]} — ${m[3]} [${m[5]}]: ${m[7]}`);
  }
  lines.push('\n• Estado bloqueado: #?? — ??? | Encontre na aventura para registrar.');
  lines.push('• Dica da aba Palco: Dica: você pode tocar ou dançar qualquer uma das 6 músicas no Palco do Cap. 4, no Píer (Cap. 7) ou ouvir pela barra "Tocando agora"!');
  return lines.join('\n');
}

function buildSection6() {
  const lines = [];
  lines.push('\n================================================================================');
  lines.push('6. BATALHAS ESTILO UNDERTALE (5 ENCONTROS — src/battle/battleScene.ts)');
  lines.push('================================================================================');

  const battleTs = read('src/battle/battleScene.ts');
  lines.push('--- Frases de 0 HP (ZERO_HP_QUOTES) ---');
  const zeroBlock = battleTs.match(/const ZERO_HP_QUOTES: Record<BattleKind, string> = \{([\s\S]*?)\};/)?.[1] || '';
  for (const m of extractRegexAll(zeroBlock, /(\w+):\s*'([^']+)'/g)) {
    lines.push(`• ${m[1]}: ${m[2]}`);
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
  lines.push('7. TEXTOS DOS 4 MINIGAMES');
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
    for (const m of extractRegexAll(src, /(?:fillText\(|label:\s*|feedbackText\s*=\s*)(?:`([^`]+)`|'([^']+)')/g)) {
      const text = (m[1] || m[2] || '').trim();
      if (text && !found.has(text)) {
        found.add(text);
        lines.push(`• ${text}`);
      }
    }
  }

  return lines.join('\n');
}

const fullText = [
  'QUANDO O MAR ACENDE — 12 DE JANEIRO',
  'COMPILADO COMPLETO DE DIÁLOGOS E TEXTOS PARA CONFERÊNCIA',
  `Gerado em: ${new Date().toISOString()}`,
  '',
  buildSection1(),
  buildSection2(),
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
