import './styles/main.css';
import './styles/envelope.css';
import { ENDESGA32 } from './engine/palette';
import { audioManager } from './audio/audioManager';
import { InkRunner, StoryLine } from './story/inkRunner';
import { ZONES, renderTilemap, renderAmbientOverlay, resolveMovement, MapObject } from './overworld/tilemap';
import { Follower } from './overworld/follower';
import { drawOverworldCharacter } from './overworld/sprites';
import { DialogueBox } from './ui/dialogueBox';
import { BiopedexModal } from './ui/biopedex';
import { BattleScene, BattleKind } from './battle/battleScene';
import { Envelope3DView } from './ui/envelope3d';
import { GuitarHeroGame } from './minigames/guitarHeroGame';
import { BiotechLabGame } from './minigames/biotechLabGame';
import { OwlFlightGame } from './minigames/owlFlightGame';
import { GeckoPhotoGame } from './minigames/geckoPhotoGame';

const STORAGE_KEY = 'quando_o_mar_acende_12jan_v3';
const VIEW_W = 270;
const VIEW_H = 480;

const gameStage = document.getElementById('game-stage')!;
const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const hudZone = document.getElementById('hud-zone')!;
const hudObjective = document.getElementById('hud-objective')!;
const btnQuickCard = document.getElementById('btn-quick-card')!;
const btnCamera = document.getElementById('btn-camera')!;
const btnOpenAlbum = document.getElementById('btn-open-album')!;
const pwaBadge = document.getElementById('pwa-status-badge')!;

const keepsakeOverlay = document.getElementById('keepsake-overlay')!;
const keepsakeImg = document.getElementById('keepsake-img') as HTMLImageElement;
const keepsakeCaption = document.getElementById('keepsake-caption')!;

const runner = new InkRunner();
const dialogue = new DialogueBox();
const biopedex = new BiopedexModal();
const battle = new BattleScene();
const envelope = new Envelope3DView();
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
let tapTarget: { x: number; y: number; knot?: string } | null = null;
let twilightTint = false;
let activeCutsceneImg: HTMLImageElement | null = null;
let portalCooldownMs = 0;

const openedGifts = new Set<string>();
const unlockedPhotos = new Set<string>();
const ghScores: Record<string, { score: number; rank: string }> = {};

const joy = { dx: 0, dy: 0 };
const keys = new Set<string>();

function isMinigameActive(): boolean {
  return guitarHero.active || biotechLab.active || owlFlight.active || geckoPhoto.active;
}

function updateFullscreenClass(): void {
  const full = battle.active || isMinigameActive();
  gameStage.classList.toggle('fullscreen-stage', full);
}

// PWA offline status
if ('serviceWorker' in navigator) {
  navigator.storage?.persist?.().catch(() => undefined);
  navigator.serviceWorker
    .register('./sw.js')
    .then((reg) => {
      if (reg.active) {
        pwaBadge.textContent = '✓ Pronto para jogar offline na praia';
      } else {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          nw?.addEventListener('statechange', () => {
            if (nw.state === 'activated') {
              pwaBadge.textContent = '✓ Pronto para jogar offline na praia';
            }
          });
        });
      }
    })
    .catch(() => {
      pwaBadge.textContent = '✓ Modo local pronto';
    });
} else {
  pwaBadge.textContent = '✓ Modo local pronto';
}

if (localStorage.getItem(STORAGE_KEY)) {
  btnOpenAlbum.classList.remove('hidden');
}

function setScreen(id: string): void {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.getElementById(id)?.classList.add('active');
}

function updateObjectiveHint(): void {
  if (currentZoneId === 'zona1') {
    hudObjective.textContent = runner.getVar<boolean>('bioprocess_calibrated')
      ? 'Siga ao norte até o Penhasco'
      : 'Calibre o kit na Bancada e fale com Soren';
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
      ? 'Portão norte aberto para Verona'
      : 'Toque no Palco (Guitar Hero) com as bandas';
  } else if (currentZoneId === 'zona5') {
    hudObjective.textContent = runner.getVar<boolean>('verona_rewritten')
      ? 'Siga ao norte para o Píer 12/01!'
      : 'Reescreva a cena na Sacada com Julieta';
  } else {
    hudObjective.textContent = runner.getVar<boolean>('festa_liberada')
      ? `Festa Livre • Presentes ${openedGifts.size}/6`
      : 'Fale com Bruno, Molly e aproxime-se do Bolo!';
  }
}

function switchZone(zoneId: string): void {
  const z = ZONES[zoneId];
  if (!z) return;
  currentZoneId = zoneId;
  hudZone.textContent = z.title;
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
  updateObjectiveHint();
  audioManager.playBgm(z.bgm);
}

function showCutscene(name: string): void {
  const img = new Image();
  img.src = `assets/cutscenes/${name}.webp`;
  activeCutsceneImg = img;
}

const KEEPSAKE_CAPTIONS: Record<string, string> = {
  gift_1: 'Presente #1: Frasco eterno de Aliivibrio fischeri (450–490 nm)',
  gift_2: "Presente #2: Miniatura do elmo de Ga'Hoole + bilhete do Ezylryb",
  gift_3: 'Presente #3: Salvo-conduto de La Push + gravata de folha do Rowlet',
  gift_4: 'Presente #4: Vinil duplo Garrafa de Klein & Undertow / Common Blue',
  gift_5: 'Presente #5: Romeu & Julieta com final feliz reescrito à mão',
  gift_6: 'Presente #6: Broche da Molly (olhos amarelos) + abraço do Bruno',
  photo_1: 'Álbum #1: Clareira da Restinga — Rowlet, Pikachu & Eevee',
  photo_2: "Álbum #2: Voo Noturno sobre o Penhasco de Ga'Hoole",
  photo_3: 'Álbum #3: Treaty Line & Fogueira de La Push (2008)',
  photo_4: 'Álbum #4: Palco Vitral — Astra Centauri & Warpaint',
  photo_5: 'Álbum #5: Sacada de Verona sem Tragédia',
  photo_6: 'Álbum #6: Todo Mundo no Píer Estrelado (12/01)',
};

let pendingKeepsakeCb: (() => void) | null = null;
function showKeepsake(id: string, cb: () => void): void {
  keepsakeImg.src = `assets/keepsakes/${id}.webp`;
  keepsakeCaption.textContent = KEEPSAKE_CAPTIONS[id] || id;
  if (id.startsWith('photo_')) unlockedPhotos.add(id);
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
  if (line.zone && line.zone !== currentZoneId) switchZone(line.zone);
  if (line.sfx) audioManager.playSfx(line.sfx);
  if (line.bgm) audioManager.playBgm(line.bgm);
  if (line.fx === 'twilight_tint') twilightTint = true;
  if (line.fx === 'clear_tint') twilightTint = false;
  if (line.fx === 'clear_cutscene' || line.fx === 'decompression_tide') activeCutsceneImg = null;
  if (line.cutscene) showCutscene(line.cutscene);
  if (runner.getVar<boolean>('soren_following')) follower.active = true;
  if (runner.getVar<boolean>('camera_unlocked')) btnCamera.classList.remove('hidden');
  if (runner.getVar<boolean>('festa_liberada')) {
    btnQuickCard.classList.remove('hidden');
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ unlocked: true }));
  }
  updateObjectiveHint();
}

function launchMinigame(id: string, afterCb: () => void): void {
  dialogue.hide();
  activeCutsceneImg = null;

  const doneWrap = (res: { score: number; rank: string; photoId?: string; trackId?: string }) => {
    if (res.trackId) {
      const prev = ghScores[res.trackId];
      if (!prev || res.score > prev.score) {
        ghScores[res.trackId] = { score: res.score, rank: res.rank };
      }
      runner.setVar('played_stage_show', true);
      audioManager.playBgm(ZONES[currentZoneId].bgm);
    }
    if (res.photoId) unlockedPhotos.add(res.photoId);
    updateFullscreenClass();
    updateObjectiveHint();
    afterCb();
  };

  if (id === 'guitar_astra') void guitarHero.start('astra_garrafa_klein', doneWrap);
  else if (id === 'guitar_warpaint') void guitarHero.start('warpaint_undertow_blue', doneWrap);
  else if (id === 'guitar_pier') void guitarHero.start('pier_jam_pelas_maos', doneWrap);
  else if (id === 'biotech_lab') {
    biotechLab.start((res) => {
      runner.setVar('bioprocess_calibrated', true);
      doneWrap(res);
    });
  } else if (id === 'owl_flight') {
    owlFlight.start((res) => {
      switchZone('zona3');
      doneWrap(res);
    });
  } else if (id === 'gecko_photo') {
    const pid =
      currentZoneId === 'zona1' ? 'photo_1'
      : currentZoneId === 'zona2' ? 'photo_2'
      : currentZoneId === 'zona3' ? 'photo_3'
      : currentZoneId === 'zona4' ? 'photo_4'
      : currentZoneId === 'zona5' ? 'photo_5'
      : 'photo_6';
    geckoPhoto.start(pid, doneWrap);
  }
  updateFullscreenClass();
}

function launchBattle(kind: BattleKind, afterCb: () => void): void {
  dialogue.hide();
  activeCutsceneImg = null;
  battle.start(kind, Boolean(runner.getVar('seen_genocide_fakeout')), (res) => {
    if (res.fightRenamed) runner.setVar('seen_genocide_fakeout', true);
    if (res.fightAttempted > 0) {
      runner.setVar('tried_fight', Number(runner.getVar('tried_fight') || 0) + res.fightAttempted);
    }
    if (kind === 'twilight_owl') runner.setVar('twilight_owl_befriended', true);
    if (kind === 'quorum_tide') runner.setVar('bioprocess_solve', true);
    if (kind === 'verona_tragedy') runner.setVar('verona_rewritten', true);
    updateFullscreenClass();
    audioManager.playBgm(ZONES[currentZoneId].bgm);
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
      activeCutsceneImg = null;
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
    dialogue.showChoices(choices, (idx) => {
      audioManager.playSfx('menu');
      runner.choose(idx);
      runStoryStep();
    });
  } else {
    activeCutsceneImg = null;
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
    if (obj.type === 'spawn' || obj.type === 'trigger') continue;
    const d = Math.hypot(obj.x - playerX, obj.y - playerY);
    if (d < bestDist) {
      bestDist = d;
      closest = obj;
    }
  }
  if (closest?.props.knot) {
    if (closest.type === 'portal' && closest.props.gateVar && !runner.getVar<boolean>(closest.props.gateVar)) {
      startKnot(`${currentZoneId}_portal_bloqueado`);
      return;
    }
    startKnot(closest.props.knot);
  }
}

// Title Screen & HUD Buttons
document.getElementById('btn-start-game')?.addEventListener('click', async () => {
  await audioManager.unlock();
  audioManager.playSfx('quorum_chime');
  setScreen('game-stage');
  switchZone('zona1');
  runStoryStep();
});

btnOpenAlbum.addEventListener('click', async () => {
  await audioManager.unlock();
  setScreen('game-stage');
  runner.setVar('festa_liberada', true);
  runner.setVar('camera_unlocked', true);
  runner.setVar('soren_following', true);
  follower.active = true;
  btnQuickCard.classList.remove('hidden');
  btnCamera.classList.remove('hidden');
  switchZone('zona6');
  envelope.show(() => undefined);
});

btnQuickCard.addEventListener('click', () => {
  envelope.show(() => undefined);
});

btnCamera.addEventListener('click', () => {
  if (dialogue.isOpen() || battle.active || isMinigameActive()) return;
  launchMinigame('gecko_photo', () => undefined);
});

document.getElementById('btn-biopedex')?.addEventListener('click', () => {
  audioManager.playSfx('menu');
  biopedex.open({
    bioprocessCalibrated: Boolean(runner.getVar('bioprocess_calibrated')),
    bioprocessSolve: Boolean(runner.getVar('bioprocess_solve')),
    giftsOpened: openedGifts.size,
    brunoScares: Number(runner.getVar('bruno_scare_count') || 0),
    mollyPets: Number(runner.getVar('molly_pets') || 0),
    photos: Array.from(unlockedPhotos),
    ghScores,
  });
});

document.getElementById('btn-action')?.addEventListener('click', () => {
  interactNearest();
});

// Canvas pointer handling (routes to minigames or free-roam tap-to-walk/interact)
canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const lx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
  const ly = ((e.clientY - rect.top) / rect.height) * VIEW_H;

  if (guitarHero.active) {
    guitarHero.handlePointer(lx, ly, true);
    return;
  }
  if (biotechLab.active) {
    biotechLab.handleTap(lx, ly);
    return;
  }
  if (owlFlight.active) {
    owlFlight.handlePointer(ly, true);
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
    if (obj.type === 'spawn' || obj.type === 'trigger') continue;
    const d = Math.hypot(obj.x + 8 - worldX, obj.y + 8 - worldY);
    if (d < best) {
      best = d;
      hit = obj;
    }
  }

  if (hit) {
    tapTarget = { x: hit.x, y: hit.y + 18, knot: hit.props.knot };
  } else {
    tapTarget = { x: worldX - 8, y: worldY - 8 };
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!owlFlight.active) return;
  const rect = canvas.getBoundingClientRect();
  const ly = ((e.clientY - rect.top) / rect.height) * VIEW_H;
  if (e.buttons > 0) owlFlight.handlePointer(ly, true);
});

canvas.addEventListener('pointerup', (e) => {
  if (guitarHero.active) {
    const rect = canvas.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    const ly = ((e.clientY - rect.top) / rect.height) * VIEW_H;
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
  const dt = Math.min(50, now - lastTime);
  lastTime = now;
  if (portalCooldownMs > 0) portalCooldownMs = Math.max(0, portalCooldownMs - dt);

  let vx = joy.dx;
  let vy = joy.dy;
  if (keys.has('arrowleft') || keys.has('a')) vx -= 1;
  if (keys.has('arrowright') || keys.has('d')) vx += 1;
  if (keys.has('arrowup') || keys.has('w')) vy -= 1;
  if (keys.has('arrowdown') || keys.has('s')) vy += 1;

  if (Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1) tapTarget = null;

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
    battle.update(dt, Boolean(runner.getVar('bioprocess_solve')));
  } else if (!dialogue.isOpen() && keepsakeOverlay.classList.contains('hidden')) {
    if (tapTarget && Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05) {
      const dx = tapTarget.x - playerX;
      const dy = tapTarget.y - playerY;
      const d = Math.hypot(dx, dy);
      if (d < 8) {
        const knot = tapTarget.knot;
        tapTarget = null;
        if (knot) startKnot(knot);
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
    const moved = resolveMovement(zone, playerX, playerY, vx * speed, vy * speed);
    playerX = moved.x;
    playerY = moved.y;
    follower.update(playerX, playerY, playerDir);

    // Smooth camera centered on Nathalia
    const targetCamX = Math.max(0, Math.min(zone.width * 16 - VIEW_W, playerX - VIEW_W / 2 + 8));
    const targetCamY = Math.max(0, Math.min(zone.height * 16 - VIEW_H, playerY - VIEW_H / 2 + 8));
    camX += (targetCamX - camX) * Math.min(1, dt / 120);
    camY += (targetCamY - camY) * Math.min(1, dt / 120);

    // Portal & trigger proximity checks (using feet center vs object center)
    if (portalCooldownMs <= 0) {
      const fx = playerX + 16;
      const fy = playerY + 34;
      for (const obj of zone.objects) {
        const ox = obj.x + 8;
        const oy = obj.y + 8;
        if (obj.type === 'portal' && Math.abs(ox - fx) < 36 && Math.abs(oy - fy) < 30) {
          if (obj.props.gateVar && !runner.getVar<boolean>(obj.props.gateVar)) {
            portalCooldownMs = 1500;
            startKnot(`${currentZoneId}_portal_bloqueado`);
          } else if (obj.props.knot) {
            portalCooldownMs = 1500;
            startKnot(obj.props.knot);
          }
          break;
        }
        if (obj.type === 'trigger' && Math.hypot(ox - fx, oy - fy) < Number(obj.props.radius || 32)) {
          portalCooldownMs = 2000;
          if (obj.props.knot) startKnot(obj.props.knot);
          break;
        }
      }
    }
  }

  // Render 270x480 pixel-perfect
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
      if (obj.type === 'spawn' || obj.type === 'portal' || obj.type === 'trigger') continue;
      const spriteKind =
        obj.type === 'gift' ? 'gift' : obj.type === 'save_point' ? 'save_point' : obj.props.sprite || obj.name;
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

    if (activeCutsceneImg && activeCutsceneImg.complete) {
      ctx.drawImage(activeCutsceneImg, 15, 20, 240, 160);
      ctx.strokeStyle = ENDESGA32.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 19, 242, 162);
    }
    if (twilightTint) {
      ctx.fillStyle = 'rgba(25, 60, 62, 0.35)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
