import './styles/main.css';
import './styles/envelope.css';
import { ENDESGA32 } from './engine/palette';
import { audioManager } from './audio/audioManager';
import { InkRunner, StoryLine } from './story/inkRunner';
import { ZONES, renderTilemap, renderAmbientOverlay, resolveMovement, isPositionBlocked, MapObject } from './overworld/tilemap';
import { Follower } from './overworld/follower';
import { drawOverworldCharacter } from './overworld/sprites';
import { DialogueBox } from './ui/dialogueBox';
import { BiopedexModal } from './ui/biopedex';
import { BattleScene, BattleKind } from './battle/battleScene';
import { Envelope3DView } from './ui/envelope3d';
import { TitleScene } from './ui/titleScene';
import { NowPlayingBar } from './ui/nowPlayingBar';
import { GuitarHeroGame } from './minigames/guitarHeroGame';
import { BiotechLabGame } from './minigames/biotechLabGame';
import { OwlFlightGame } from './minigames/owlFlightGame';
import { GeckoPhotoGame } from './minigames/geckoPhotoGame';
import { StageMode } from './minigames/types';

const STORAGE_KEY = 'quando_o_mar_acende_12jan_v5_1';
const VIEW_W = 270;
const VIEW_H = 480;
const RENDER_SCALE = 3;

const gameStage = document.getElementById('game-stage')!;
const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
canvas.width = VIEW_W * RENDER_SCALE;
canvas.height = VIEW_H * RENDER_SCALE;
const ctx = canvas.getContext('2d')!;
const hudZone = document.getElementById('hud-zone')!;
const hudObjective = document.getElementById('hud-objective')!;
const btnQuickCard = document.getElementById('btn-quick-card')!;

const cutsceneOverlay = document.getElementById('cutscene-overlay')!;
const cutsceneImg = document.getElementById('cutscene-img') as HTMLImageElement;
const btnCutsceneNext = document.getElementById('btn-cutscene-next')!;

const keepsakeOverlay = document.getElementById('keepsake-overlay')!;
const keepsakeImg = document.getElementById('keepsake-img') as HTMLImageElement;
const keepsakeCaption = document.getElementById('keepsake-caption')!;

const runner = new InkRunner();
const dialogue = new DialogueBox();
const biopedex = new BiopedexModal();
const battle = new BattleScene();
const envelope = new Envelope3DView();
const titleScene = new TitleScene();
const nowPlaying = new NowPlayingBar();
const follower = new Follower();

const guitarHero = new GuitarHeroGame();
const biotechLab = new BiotechLabGame();
const owlFlight = new OwlFlightGame();
const geckoPhoto = new GeckoPhotoGame();

let currentZoneId = 'zona1';
let playerX = 224;
let playerY = 288;
let camX = 100;
let camY = 100;
let playerDir: 'down' | 'up' | 'left' | 'right' = 'down';
let playerMoving = false;
let tapTarget: { x: number; y: number; obj?: MapObject } | null = null;
let tapStuckMs = 0;
let portalCooldownMs = 0;
let cardUnlocked = false;

const openedGifts = new Set<string>();
const unlockedPhotos = new Set<string>();
const discoveredDex = new Set<string>(['nathalia']);
const collectedItems = new Set<string>();
const ghScores: Record<string, { score: number; rank: string }> = {};

const joy = { dx: 0, dy: 0 };
const keys = new Set<string>();

interface PersistedState {
  unlocked?: boolean;
  unlockedPhotos?: string[];
  discoveredDex?: string[];
  collectedItems?: string[];
}

function loadPersistedState(): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw) as PersistedState;
    if (data.unlocked) {
      cardUnlocked = true;
      btnQuickCard.classList.remove('hidden');
    }
    if (Array.isArray(data.unlockedPhotos)) {
      for (const pid of data.unlockedPhotos) {
        unlockedPhotos.add(pid);
      }
    }
    if (Array.isArray(data.discoveredDex)) {
      for (const id of data.discoveredDex) {
        discoveredDex.add(id);
      }
    }
    if (Array.isArray(data.collectedItems)) {
      for (const id of data.collectedItems) {
        collectedItems.add(id);
      }
    }
  } catch {
    // Ignore storage read errors
  }
}

function savePersistedState(): void {
  try {
    const payload: PersistedState = {
      unlocked: cardUnlocked || Boolean(runner.getVar('festa_liberada')),
      unlockedPhotos: Array.from(unlockedPhotos),
      discoveredDex: Array.from(discoveredDex),
      collectedItems: Array.from(collectedItems),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage write errors
  }
}

const SPEAKER_TO_DEX: Record<string, string> = {
  nathalia: 'nathalia',
  rowlet: 'rowlet',
  pikachu: 'pikachu',
  eevee: 'eevee',
  soren: 'soren',
  gylfie: 'gylfie',
  ezylryb: 'ezylryb',
  twilight_coruja: 'twilight_coruja',
  edward: 'edward',
  alice: 'alice',
  bella: 'bella',
  jacob: 'jacob',
  charlie: 'charlie',
  alvaro_astra: 'alvaro_astra',
  isabela_astra: 'isabela_astra',
  caetano_astra: 'caetano_astra',
  milena_qeva: 'milena_qeva',
  conrad_qeva: 'conrad_qeva',
  vitor_qeva: 'vitor_qeva',
  warpaint_emily: 'warpaint',
  warpaint_jenny: 'warpaint',
  warpaint_theresa: 'warpaint',
  warpaint_stella: 'warpaint',
  gandalf: 'gandalf',
  frodo: 'frodo',
  sam: 'frodo',
  aragorn: 'aragorn',
  legolas: 'aragorn',
  gimli: 'aragorn',
  julieta: 'julieta',
  romeu: 'julieta',
  mercuccio: 'julieta',
  lagartixa: 'lagartixa',
  molly: 'molly',
  bruno: 'bruno',
};

function discoverFromSpeaker(speaker: string): void {
  const dexId = SPEAKER_TO_DEX[speaker];
  if (dexId && !discoveredDex.has(dexId)) {
    discoveredDex.add(dexId);
    savePersistedState();
  }
}

function isMinigameActive(): boolean {
  return guitarHero.active || biotechLab.active || owlFlight.active || geckoPhoto.active;
}

function updateFullscreenClass(): void {
  const full = battle.active || isMinigameActive();
  gameStage.classList.toggle('fullscreen-stage', full);
  nowPlaying.setLocked(full);
}

// Silent PWA offline registration
if ('serviceWorker' in navigator) {
  navigator.storage?.persist?.().catch(() => undefined);
  navigator.serviceWorker.register('./sw.js').catch(() => undefined);
}

loadPersistedState();
titleScene.start();

function setScreen(id: string): void {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.getElementById(id)?.classList.add('active');
}

function updateObjectiveHint(): void {
  if (currentZoneId === 'zona1') {
    const ingCount =
      (runner.getVar<boolean>('ing_agua_mare') ? 1 : 0) +
      (runner.getVar<boolean>('ing_brilho_concha') ? 1 : 0) +
      (runner.getVar<boolean>('ing_brisa_folha') ? 1 : 0);
    if (runner.getVar<boolean>('bioprocess_calibrated')) {
      hudObjective.textContent = 'Siga pela trilha norte até o Penhasco';
    } else if (!runner.getVar<boolean>('carta_misteriosa_lida') && ingCount === 0) {
      hudObjective.textContent = 'Leia a carta na canga (ao sul) ou explore a restinga';
    } else if (ingCount < 3) {
      hudObjective.textContent = `Fale com os 3 Pokémon a nordeste na restinga (${ingCount}/3)`;
    } else {
      hudObjective.textContent = 'Acenda o frasco na Mesa de Praia (à direita)';
    }
  } else if (currentZoneId === 'zona2') {
    hudObjective.textContent = runner.getVar<boolean>('twilight_owl_befriended')
      ? 'Voe pela rampa ao norte rumo a La Push'
      : 'Converse com Ezylryb e o Corujão Twilight';
  } else if (currentZoneId === 'zona3') {
    hudObjective.textContent = runner.getVar<boolean>('bioprocess_solve')
      ? 'Trilha norte aberta para a Cidade Baixa'
      : 'Explore La Push e acenda a maré ao sul';
  } else if (currentZoneId === 'zona4') {
    hudObjective.textContent = runner.getVar<boolean>('played_stage_show')
      ? 'Portão norte aberto para Terra-média'
      : 'Toque ou dance no Palco com as bandas';
  } else if (currentZoneId === 'zona_lotr') {
    hudObjective.textContent = runner.getVar<boolean>('lotr_fellowship_sealed')
      ? 'Estrada norte aberta rumo a Verona!'
      : 'Ajude Gandalf e a Sociedade na Terra-média';
  } else if (currentZoneId === 'zona5') {
    hudObjective.textContent = runner.getVar<boolean>('verona_rewritten')
      ? 'Siga ao norte para o Píer 12/01!'
      : 'Reescreva a cena na Sacada com Julieta';
  } else {
    hudObjective.textContent = runner.getVar<boolean>('festa_liberada')
      ? `Festa Livre • Presentes ${openedGifts.size}/7`
      : 'Fale com Bruno, Molly e aproxime-se do Bolo!';
  }
}

function switchZone(zoneId: string): void {
  const z = ZONES[zoneId];
  if (!z) return;
  currentZoneId = zoneId;
  hudZone.textContent = z.title;
  if (zoneId !== 'zona1' && !runner.getVar<boolean>('soren_following')) {
    runner.setVar('soren_following', true);
    follower.active = true;
  }
  const spawn = z.objects.find((o) => o.type === 'spawn');
  if (spawn) {
    playerX = spawn.x;
    playerY = spawn.y;
    follower.reset(playerX, playerY);
    camX = Math.max(0, Math.min(z.width * 16 - VIEW_W, playerX - VIEW_W / 2 + 16));
    camY = Math.max(0, Math.min(z.height * 16 - VIEW_H, playerY - VIEW_H / 2 + 16));
  }
  portalCooldownMs = 1200;
  tapTarget = null;
  tapStuckMs = 0;
  updateObjectiveHint();
  void audioManager.playBgm(z.bgm);
}

function showCutscene(name: string): void {
  cutsceneImg.src = `assets/cutscenes/${name}.webp`;
  cutsceneOverlay.classList.remove('hidden');
}

function hideCutscene(): void {
  cutsceneOverlay.classList.add('hidden');
}

btnCutsceneNext.addEventListener('click', (e) => {
  e.stopPropagation();
  if (dialogue.isOpen()) {
    dialogue.handleTap();
  } else {
    hideCutscene();
  }
});

cutsceneOverlay.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('button')) return;
  if (dialogue.isOpen()) {
    dialogue.handleTap();
  } else {
    hideCutscene();
  }
});

const KEEPSAKE_CAPTIONS: Record<string, string> = {
  gift_1: 'Presente #1: Frasco eterno de Mar Brilhante da Mesa de Praia',
  gift_2: "Presente #2: Miniatura do elmo de Ga'Hoole + bilhete do Ezylryb",
  gift_3: 'Presente #3: Salvo-conduto de La Push + gravata de folha do Rowlet',
  gift_4: 'Presente #4: Vinil duplo Garrafa de Klein, QEVA? & Warpaint',
  gift_5: 'Presente #5: Romeu & Julieta com final feliz reescrito à mão',
  gift_6: 'Presente #6: Broche da Molly (olhos amarelos) + abraço do Bruno',
  gift_7: 'Presente #7: Chave de Mithril + luz de Eärendil e fogos de Gandalf',
  photo_1: 'Álbum #1: Clareira da Restinga — Rowlet, Pikachu & Eevee',
  photo_2: "Álbum #2: Voo Noturno sobre o Penhasco de Ga'Hoole",
  photo_3: 'Álbum #3: Linha do Tratado & Fogueira de La Push (2008)',
  photo_4: 'Álbum #4: Palco Vitral — Astra Centauri, QEVA? & Warpaint',
  photo_5: 'Álbum #5: Sacada de Verona sem Tragédia',
  photo_6: 'Álbum #6: Todo Mundo no Píer Estrelado (12/01)',
  photo_7: 'Álbum #7: Sociedade na Terra-média sob as Árvores Douradas',
};

let pendingKeepsakeCb: (() => void) | null = null;
function showKeepsake(id: string, cb: () => void): void {
  keepsakeImg.src = `assets/keepsakes/${id}.webp`;
  keepsakeCaption.textContent = KEEPSAKE_CAPTIONS[id] || id;
  if (id.startsWith('photo_')) {
    unlockedPhotos.add(id);
    savePersistedState();
  }
  pendingKeepsakeCb = cb;
  keepsakeOverlay.classList.remove('hidden');
}

document.getElementById('btn-close-keepsake')?.addEventListener('click', () => {
  keepsakeOverlay.classList.add('hidden');
  const cb = pendingKeepsakeCb;
  pendingKeepsakeCb = null;
  cb?.();
});

function handleLineEffects(line: StoryLine): void {
  if (line.speaker) discoverFromSpeaker(line.speaker);
  if (line.zone && line.zone !== currentZoneId) switchZone(line.zone);
  if (line.sfx) audioManager.playSfx(line.sfx);
  if (line.bgm) void audioManager.playBgm(line.bgm);
  if (line.fx === 'clear_cutscene' || line.fx === 'decompression_tide') hideCutscene();
  if (line.cutscene) showCutscene(line.cutscene);
  if (line.items && line.items.length > 0) {
    let added = false;
    for (const itemId of line.items) {
      if (!collectedItems.has(itemId)) {
        collectedItems.add(itemId);
        added = true;
      }
    }
    if (added) {
      if (!line.sfx) audioManager.playSfx('quorum_chime');
      savePersistedState();
    }
  }
  if (runner.getVar<boolean>('bioprocess_calibrated') && !collectedItems.has('frasco_mar')) {
    collectedItems.add('frasco_mar');
    savePersistedState();
  }
  if (runner.getVar<boolean>('soren_following')) follower.active = true;
  if (runner.getVar<boolean>('festa_liberada')) {
    cardUnlocked = true;
    btnQuickCard.classList.remove('hidden');
    savePersistedState();
  }
  updateObjectiveHint();
}

const STAGE_MINIGAME_MAP: Record<string, { trackId: string; mode: StageMode }> = {
  guitar_astra: { trackId: 'astra_garrafa_klein', mode: 'play' },
  guitar_pelas_maos: { trackId: 'pier_jam_pelas_maos', mode: 'play' },
  guitar_pier: { trackId: 'pier_jam_pelas_maos', mode: 'play' },
  guitar_qeva_anjo: { trackId: 'qeva_anjo_azul', mode: 'play' },
  guitar_qeva_tempo: { trackId: 'qeva_tempo_maos', mode: 'play' },
  guitar_warpaint_common: { trackId: 'warpaint_undertow_blue', mode: 'play' },
  guitar_warpaint: { trackId: 'warpaint_undertow_blue', mode: 'play' },
  guitar_warpaint_undertow: { trackId: 'warpaint_undertow', mode: 'play' },
  dance_astra: { trackId: 'astra_garrafa_klein', mode: 'dance' },
  dance_pelas_maos: { trackId: 'pier_jam_pelas_maos', mode: 'dance' },
  dance_qeva_anjo: { trackId: 'qeva_anjo_azul', mode: 'dance' },
  dance_qeva_tempo: { trackId: 'qeva_tempo_maos', mode: 'dance' },
  dance_warpaint_common: { trackId: 'warpaint_undertow_blue', mode: 'dance' },
  dance_warpaint_undertow: { trackId: 'warpaint_undertow', mode: 'dance' },
};

function launchMinigame(id: string, afterCb: () => void): void {
  dialogue.hide();
  hideCutscene();

  const doneWrap = (res: {
    score: number;
    rank: string;
    photoId?: string;
    trackId?: string;
  }) => {
    if (res.trackId) {
      const prev = ghScores[res.trackId];
      if (!prev || res.score > prev.score) {
        ghScores[res.trackId] = { score: res.score, rank: res.rank };
      }
      runner.setVar('played_stage_show', true);
      void audioManager.playBgm(ZONES[currentZoneId].bgm, true, undefined, true);
    }
    if (res.photoId) {
      unlockedPhotos.add(res.photoId);
      discoveredDex.add('lagartixa');
      savePersistedState();
    }
    updateFullscreenClass();
    updateObjectiveHint();
    afterCb();
  };

  const stageCfg = STAGE_MINIGAME_MAP[id];
  if (stageCfg) {
    void guitarHero.start(stageCfg.trackId, stageCfg.mode, doneWrap);
  } else if (id === 'biotech_lab') {
    biotechLab.start((res) => {
      runner.setVar('bioprocess_calibrated', true);
      if (!runner.getVar<boolean>('soren_following')) {
        runner.setVar('soren_following', true);
        follower.active = true;
      }
      collectedItems.add('frasco_mar');
      savePersistedState();
      doneWrap(res);
    });
  } else if (id === 'owl_flight') {
    owlFlight.start((res) => {
      switchZone('zona3');
      doneWrap(res);
    });
  } else if (id === 'gecko_photo') {
    const pid =
      currentZoneId === 'zona1'
        ? 'photo_1'
        : currentZoneId === 'zona2'
          ? 'photo_2'
          : currentZoneId === 'zona3'
            ? 'photo_3'
            : currentZoneId === 'zona4'
              ? 'photo_4'
              : currentZoneId === 'zona_lotr'
                ? 'photo_7'
                : currentZoneId === 'zona5'
                  ? 'photo_5'
                  : 'photo_6';
    geckoPhoto.start(pid, doneWrap);
  }
  updateFullscreenClass();
}

function launchBattle(kind: BattleKind, afterCb: () => void): void {
  dialogue.hide();
  hideCutscene();
  battle.start(kind, Boolean(runner.getVar('seen_genocide_fakeout')), Array.from(collectedItems), (res) => {
    if (res.fightRenamed) runner.setVar('seen_genocide_fakeout', true);
    if (res.fightAttempted > 0) {
      runner.setVar('tried_fight', Number(runner.getVar('tried_fight') || 0) + res.fightAttempted);
    }
    if (kind === 'twilight_owl') runner.setVar('twilight_owl_befriended', true);
    if (kind === 'quorum_tide') runner.setVar('bioprocess_solve', true);
    if (kind === 'lotr_council') runner.setVar('lotr_fellowship_sealed', true);
    if (kind === 'verona_tragedy') runner.setVar('verona_rewritten', true);
    updateFullscreenClass();
    void audioManager.playBgm(ZONES[currentZoneId].bgm, true, undefined, true);
    updateObjectiveHint();
    afterCb();
  });
  updateFullscreenClass();
}

function runStoryStep(): void {
  const line = runner.stepLine();
  if (line) {
    handleLineEffects(line);

    const continueChain = () => runStoryStep();

    if (line.battle) {
      if (line.text) {
        dialogue.showLine(line, () => launchBattle(line.battle!, continueChain));
      } else {
        launchBattle(line.battle, continueChain);
      }
      return;
    }

    if (line.minigame) {
      if (line.text) {
        dialogue.showLine(line, () => launchMinigame(line.minigame!, continueChain));
      } else {
        launchMinigame(line.minigame, continueChain);
      }
      return;
    }

    if (line.keepsake) {
      showKeepsake(line.keepsake, () => {
        if (line.text) dialogue.showLine(line, continueChain);
        else continueChain();
      });
      return;
    }

    if (line.screen === 'envelope_3d') {
      dialogue.hide();
      hideCutscene();
      envelope.show(() => {
        if (currentZoneId !== 'zona6') switchZone('zona6');
        continueChain();
      });
      return;
    }

    if (line.text) {
      dialogue.showLine(line, continueChain);
      return;
    }
    continueChain();
    return;
  }

  const choices = runner.getChoices();
  if (choices.length > 0) {
    hideCutscene();
    dialogue.showChoices(choices, (idx) => {
      audioManager.playSfx('menu');
      runner.choose(idx);
      runStoryStep();
    });
  } else {
    hideCutscene();
    dialogue.hide();
  }
}

function startKnot(knot: string): void {
  if (knot.startsWith('festa_presente_')) {
    openedGifts.add(knot);
  }
  runner.jumpToKnot(knot);
  runStoryStep();
}

function isObjectHidden(obj: MapObject): boolean {
  return obj.name === 'soren_npc' && Boolean(runner.getVar<boolean>('soren_following'));
}

function resetMovementInputs(): void {
  tapTarget = null;
  tapStuckMs = 0;
  joyOrigin = null;
  joy.dx = 0;
  joy.dy = 0;
  joyKnob.style.transform = 'translate(0, 0)';
}

function pushOutOfZoneHazard(ox: number, oy: number, minDist: number, verticalOnly = false): void {
  const zone = ZONES[currentZoneId];
  let dx = playerX + 8 - ox;
  let dy = playerY + 12 - oy;
  if (verticalOnly) {
    dx = 0;
    dy = dy >= 0 ? 1 : -1;
  } else {
    const len = Math.hypot(dx, dy);
    if (len < 0.5) {
      dx = 0;
      dy = -1;
    } else {
      dx /= len;
      dy /= len;
    }
  }
  for (let step = 0; step < 20; step++) {
    const fx = playerX + 8;
    const fy = playerY + 12;
    const dist = verticalOnly ? Math.abs(oy - fy) : Math.hypot(ox - fx, oy - fy);
    if (dist >= minDist) break;
    const moved = resolveMovement(zone, playerX, playerY, dx * 4, dy * 4);
    if (moved.x === playerX && moved.y === playerY) break;
    playerX = moved.x;
    playerY = moved.y;
  }
}

function triggerMapObject(obj: MapObject): void {
  if (obj.type === 'portal') {
    if (obj.props.gateVar && !runner.getVar<boolean>(obj.props.gateVar)) {
      resetMovementInputs();
      pushOutOfZoneHazard(obj.x + 8, obj.y + 8, 38, true);
      portalCooldownMs = 1500;
      startKnot(`${currentZoneId}_portal_bloqueado`);
      return;
    }
    if (obj.props.knot) {
      resetMovementInputs();
      portalCooldownMs = 1500;
      startKnot(obj.props.knot);
    }
    return;
  }
  if (obj.props.knot) {
    resetMovementInputs();
    startKnot(obj.props.knot);
  }
}

function interactNearest(): void {
  if (dialogue.isOpen()) {
    dialogue.handleTap();
    return;
  }
  if (battle.active || isMinigameActive()) return;

  const zone = ZONES[currentZoneId];
  let closest: MapObject | null = null;
  let bestDist = 38;
  for (const obj of zone.objects) {
    if (obj.type === 'spawn' || obj.type === 'trigger' || isObjectHidden(obj)) continue;
    const d = Math.hypot(obj.x - playerX, obj.y - playerY);
    if (d < bestDist) {
      bestDist = d;
      closest = obj;
    }
  }
  if (!closest && currentZoneId === 'zona1' && follower.active) {
    const fd = Math.hypot(follower.x - playerX, follower.y - playerY);
    if (fd < 42) {
      closest = {
        id: -1,
        name: 'soren_follower',
        type: 'npc',
        x: follower.x,
        y: follower.y,
        width: 16,
        height: 16,
        props: { knot: 'z1_soren_intro' },
      };
    }
  }
  if (closest) {
    triggerMapObject(closest);
  }
}

// Title Screen & HUD Buttons
document.getElementById('btn-start-game')?.addEventListener('click', async () => {
  titleScene.stop();
  await audioManager.unlock();
  audioManager.playSfx('quorum_chime');
  setScreen('game-stage');
  switchZone('zona1');
  runStoryStep();
});

btnQuickCard.addEventListener('click', () => {
  envelope.show(() => undefined);
});

document.getElementById('btn-biopedex')?.addEventListener('click', () => {
  audioManager.playSfx('menu');
  biopedex.open({
    giftsOpened: openedGifts.size,
    brunoScares: Number(runner.getVar('bruno_scare_count') || 0),
    mollyPets: Number(runner.getVar('molly_pets') || 0),
    photos: Array.from(unlockedPhotos),
    discoveredDex: Array.from(discoveredDex),
    inventoryCount: collectedItems.size,
    festaLiberada: cardUnlocked || Boolean(runner.getVar('festa_liberada')),
  });
});

document.getElementById('btn-action')?.addEventListener('click', () => {
  interactNearest();
});

function clientToLogical(clientX: number, clientY: number): { lx: number; ly: number; inside: boolean } {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H) || 1;
  const drawW = VIEW_W * scale;
  const drawH = VIEW_H * scale;
  const offsetX = (rect.width - drawW) / 2;
  const offsetY = (rect.height - drawH) / 2;
  const rawX = ((clientX - rect.left - offsetX) / drawW) * VIEW_W;
  const rawY = ((clientY - rect.top - offsetY) / drawH) * VIEW_H;
  const inside = rawX >= 0 && rawX <= VIEW_W && rawY >= 0 && rawY <= VIEW_H;
  return {
    lx: Math.max(0, Math.min(VIEW_W, rawX)),
    ly: Math.max(0, Math.min(VIEW_H, rawY)),
    inside,
  };
}

// Canvas pointer handling (routes to minigames or free-roam tap-to-walk/interact)
canvas.addEventListener('pointerdown', (e) => {
  const { lx, ly, inside } = clientToLogical(e.clientX, e.clientY);
  if (!inside) return;

  if (guitarHero.active) {
    guitarHero.handlePointer(lx, ly, true);
    return;
  }
  if (biotechLab.active) {
    biotechLab.handleTap(lx, ly);
    return;
  }
  if (owlFlight.active) {
    owlFlight.handlePointer(lx, ly, true);
    return;
  }
  if (geckoPhoto.active) {
    geckoPhoto.handleTap(lx, ly);
    return;
  }
  if (dialogue.isOpen() || battle.active) return;

  const worldX = lx + camX;
  const worldY = ly + camY;
  const zone = ZONES[currentZoneId];

  let hit: MapObject | null = null;
  let best = 30;
  for (const obj of zone.objects) {
    if (obj.type === 'spawn' || obj.type === 'trigger' || isObjectHidden(obj)) continue;
    const d = Math.hypot(obj.x + 8 - worldX, obj.y + 8 - worldY);
    if (d < best) {
      best = d;
      hit = obj;
    }
  }

  if (!hit && currentZoneId === 'zona1' && follower.active) {
    const fd = Math.hypot(follower.x + 8 - worldX, follower.y + 8 - worldY);
    if (fd < 28) {
      hit = {
        id: -1,
        name: 'soren_follower',
        type: 'npc',
        x: follower.x,
        y: follower.y,
        width: 16,
        height: 16,
        props: { knot: 'z1_soren_intro' },
      };
    }
  }

  tapStuckMs = 0;
  if (hit) {
    const candidates = [
      [0, 18],
      [0, -18],
      [-18, 0],
      [18, 0],
    ].filter(([ox, oy]) => !isPositionBlocked(zone, hit.x + ox, hit.y + oy));
    let standX = hit.x;
    let standY = hit.y;
    if (candidates.length > 0) {
      candidates.sort(
        ([ax, ay], [bx, by]) =>
          Math.hypot(hit.x + ax - playerX, hit.y + ay - playerY) -
          Math.hypot(hit.x + bx - playerX, hit.y + by - playerY),
      );
      standX = hit.x + candidates[0][0];
      standY = hit.y + candidates[0][1];
    }
    tapTarget = { x: standX, y: standY, obj: hit };
  } else {
    tapTarget = { x: worldX - 8, y: worldY - 8 };
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!owlFlight.active) return;
  const { lx, ly } = clientToLogical(e.clientX, e.clientY);
  if (e.buttons > 0 && ly < 404) owlFlight.handlePointer(lx, ly, true);
});

canvas.addEventListener('pointerup', (e) => {
  if (guitarHero.active) {
    const { lx, ly } = clientToLogical(e.clientX, e.clientY);
    guitarHero.handlePointer(lx, ly, false);
  }
});

// Virtual Joystick (deadzone 8px)
const joyZone = document.getElementById('joystick-zone')!;
const joyKnob = document.getElementById('joystick-knob')!;
let joyOrigin: { x: number; y: number } | null = null;

joyZone.addEventListener('pointerdown', (e) => {
  joyZone.setPointerCapture(e.pointerId);
  const rect = joyZone.getBoundingClientRect();
  joyOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  tapTarget = null;
});

joyZone.addEventListener('pointermove', (e) => {
  if (!joyOrigin) return;
  const dx = e.clientX - joyOrigin.x;
  const dy = e.clientY - joyOrigin.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 8) {
    joy.dx = 0;
    joy.dy = 0;
    joyKnob.style.transform = 'translate(0, 0)';
    return;
  }
  const maxR = 26;
  const clamped = Math.min(dist, maxR);
  joy.dx = dx / dist;
  joy.dy = dy / dist;
  joyKnob.style.transform = `translate(${joy.dx * clamped}px, ${joy.dy * clamped}px)`;
});

joyZone.addEventListener('pointerup', () => {
  joyOrigin = null;
  joy.dx = 0;
  joy.dy = 0;
  joyKnob.style.transform = 'translate(0, 0)';
});

window.addEventListener('keydown', (e) => {
  keys.add(e.key.toLowerCase());
  if (guitarHero.active) {
    guitarHero.handleKey(e.key, true);
    return;
  }
  if (owlFlight.active) {
    owlFlight.handleKey(e.key);
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    interactNearest();
  }
});
window.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase());
  if (guitarHero.active) guitarHero.handleKey(e.key, false);
});

// Main 60fps Pixel-Perfect Loop (270x480)
let lastTime = performance.now();
function loop(now: number): void {
  const dt = Math.min(50, Math.max(0, now - lastTime));
  lastTime = now;
  const uiBlocking =
    dialogue.isOpen() ||
    !cutsceneOverlay.classList.contains('hidden') ||
    !keepsakeOverlay.classList.contains('hidden') ||
    battle.active ||
    isMinigameActive();
  if (!uiBlocking && portalCooldownMs > 0) {
    portalCooldownMs = Math.max(0, portalCooldownMs - dt);
  }

  let vx = joy.dx;
  let vy = joy.dy;
  if (keys.has('arrowleft') || keys.has('a')) vx -= 1;
  if (keys.has('arrowright') || keys.has('d')) vx += 1;
  if (keys.has('arrowup') || keys.has('w')) vy -= 1;
  if (keys.has('arrowdown') || keys.has('s')) vy += 1;

  if (Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1) {
    tapTarget = null;
    tapStuckMs = 0;
  }

  if (guitarHero.active) {
    guitarHero.update(dt);
  } else if (biotechLab.active) {
    biotechLab.update(dt);
  } else if (owlFlight.active) {
    owlFlight.update(dt);
  } else if (geckoPhoto.active) {
    geckoPhoto.update(dt);
  } else if (battle.active) {
    battle.moveSoul(vx * 1.9, vy * 1.9);
    battle.update(dt, battle.kind === 'quorum_tide' && Boolean(runner.getVar('bioprocess_solve')));
  } else if (!dialogue.isOpen() && keepsakeOverlay.classList.contains('hidden')) {
    if (tapTarget && Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05) {
      const dx = tapTarget.x - playerX;
      const dy = tapTarget.y - playerY;
      const d = Math.hypot(dx, dy);
      if (d < 8) {
        const targetObj = tapTarget.obj;
        tapTarget = null;
        tapStuckMs = 0;
        if (targetObj) triggerMapObject(targetObj);
      } else {
        vx = dx / d;
        vy = dy / d;
      }
    }

    const speed = (dt / 1000) * 78;
    playerMoving = Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1;
    if (Math.abs(vx) > Math.abs(vy)) {
      playerDir = vx < 0 ? 'left' : 'right';
    } else if (Math.abs(vy) > 0.1) {
      playerDir = vy < 0 ? 'up' : 'down';
    }

    const zone = ZONES[currentZoneId];
    const prevX = playerX;
    const prevY = playerY;
    const moved = resolveMovement(zone, playerX, playerY, vx * speed, vy * speed);
    playerX = moved.x;
    playerY = moved.y;
    if (tapTarget && Math.hypot(playerX - prevX, playerY - prevY) < 0.15) {
      tapStuckMs += dt;
      if (tapStuckMs >= 260) {
        const pendingObj = tapTarget.obj;
        tapTarget = null;
        tapStuckMs = 0;
        if (pendingObj && Math.hypot(pendingObj.x - playerX, pendingObj.y - playerY) < 44) {
          triggerMapObject(pendingObj);
        }
      }
    } else {
      tapStuckMs = 0;
    }
    follower.update(playerX, playerY, playerDir);

    // Smooth camera centered on Nathalia
    const targetCamX = Math.max(0, Math.min(zone.width * 16 - VIEW_W, playerX - VIEW_W / 2 + 8));
    const targetCamY = Math.max(0, Math.min(zone.height * 16 - VIEW_H, playerY - VIEW_H / 2 + 8));
    camX += (targetCamX - camX) * Math.min(1, dt / 120);
    camY += (targetCamY - camY) * Math.min(1, dt / 120);

    // Portal & trigger proximity checks (aligned to 16x16 foot anchor [px+2..14, py+8..15])
    if (portalCooldownMs <= 0) {
      const fx = playerX + 8;
      const fy = playerY + 12;
      for (const obj of zone.objects) {
        const ox = obj.x + 8;
        const oy = obj.y + 8;
        if (obj.type === 'portal' && Math.abs(ox - fx) < 36 && Math.abs(oy - fy) < 30) {
          triggerMapObject(obj);
          break;
        }
        const radius = Number(obj.props.radius || 32);
        if (obj.type === 'trigger' && Math.hypot(ox - fx, oy - fy) < radius) {
          resetMovementInputs();
          pushOutOfZoneHazard(ox, oy, radius + 14, false);
          portalCooldownMs = 1600;
          if (obj.props.knot) startKnot(obj.props.knot);
          break;
        }
      }
    }
  }

  // Render HiDPI 3x (810x1440 backing, 270x480 logical)
  ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = ENDESGA32.bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (guitarHero.active) {
    guitarHero.render(ctx, now);
  } else if (biotechLab.active) {
    biotechLab.render(ctx, now);
  } else if (owlFlight.active) {
    owlFlight.render(ctx, now);
  } else if (geckoPhoto.active) {
    geckoPhoto.render(ctx);
  } else if (battle.active) {
    battle.render(ctx);
  } else {
    const zone = ZONES[currentZoneId];
    const bioLit = Boolean(runner.getVar('bioprocess_solve')) || currentZoneId === 'zona6';
    renderTilemap(ctx, zone, camX, camY, now, bioLit);

    // Y-sorted renderables for genuine 2.5D RPG depth
    const renderList: Array<{ y: number; draw: () => void }> = [];
    let giftIdx = 0;
    for (const obj of zone.objects) {
      if (obj.type === 'spawn' || obj.type === 'portal' || obj.type === 'trigger' || isObjectHidden(obj)) continue;
      let spriteKind =
        obj.type === 'gift' ? 'gift' : obj.type === 'save_point' ? 'save_point' : obj.props.sprite || obj.name;
      const jacobWolfPetted = Boolean(runner.getVar<boolean>('jacob_wolf_petted'));
      if (
        jacobWolfPetted &&
        ((currentZoneId === 'zona3' && obj.name === 'jacob_npc') ||
          (currentZoneId === 'zona6' && obj.name === 'jacob_pier'))
      ) {
        spriteKind = 'jacob_lobo';
      }
      const gIdx = obj.type === 'gift' ? giftIdx++ : 0;
      const isNear = !dialogue.isOpen() && Math.hypot(obj.x - playerX, obj.y - playerY) < 34;
      renderList.push({
        y: obj.y,
        draw: () =>
          drawOverworldCharacter(ctx, spriteKind, obj.x - camX, obj.y - camY, now, {
            opened: openedGifts.has(obj.props.knot || ''),
            giftIndex: gIdx,
            near: isNear,
            icon: obj.props.icon,
          }),
      });
    }

    if (follower.active) {
      renderList.push({
        y: follower.y,
        draw: () =>
          drawOverworldCharacter(ctx, 'soren', follower.x - camX, follower.y - camY, now, {
            moving: playerMoving,
            dir: follower.dir,
          }),
      });
    }
    renderList.push({
      y: playerY,
      draw: () =>
        drawOverworldCharacter(ctx, 'nathalia', playerX - camX, playerY - camY, now, {
          moving: playerMoving,
          dir: playerDir,
        }),
    });

    renderList.sort((a, b) => a.y - b.y);
    for (const item of renderList) item.draw();

    renderAmbientOverlay(ctx, zone, now, bioLit);
  }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
