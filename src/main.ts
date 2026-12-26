import './styles/main.css';
import './styles/envelope.css';
import { ENDESGA32 } from './engine/palette';
import { audioManager } from './audio/audioManager';
import { InkRunner, StoryLine } from './story/inkRunner';
import { ZONES, renderTilemap, renderAmbientOverlay, MapObject } from './overworld/tilemap';
import { Follower } from './overworld/follower';
import { drawOverworldCharacter } from './overworld/sprites';
import { DialogueBox } from './ui/dialogueBox';
import { BiopedexModal } from './ui/biopedex';
import { BattleScene } from './battle/battleScene';
import { Envelope3DView } from './ui/envelope3d';

const STORAGE_KEY = 'mare_de_quorum_12jan_v1';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const hudZone = document.getElementById('hud-zone')!;
const btnQuickCard = document.getElementById('btn-quick-card')!;
const btnOpenAlbum = document.getElementById('btn-open-album')!;
const pwaBadge = document.getElementById('pwa-status-badge')!;

const runner = new InkRunner();
const dialogue = new DialogueBox();
const biopedex = new BiopedexModal();
const battle = new BattleScene();
const envelope = new Envelope3DView();
const follower = new Follower();

let currentZoneId = 'zona1';
let playerX = 112;
let playerY = 176;
let playerDir: 'down' | 'up' | 'left' | 'right' = 'down';
let playerMoving = false;
let twilightTint = false;
let activeCutsceneImg: HTMLImageElement | null = null;
const openedGifts = new Set<string>();

const joy = { dx: 0, dy: 0 };
const keys = new Set<string>();

// PWA offline status & persistent storage defense against iOS 7-day eviction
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
  }
  audioManager.playBgm(z.bgm);
}

function showCutscene(name: string): void {
  const img = new Image();
  img.src = `assets/cutscenes/${name}.webp`;
  activeCutsceneImg = img;
}

function handleLineEffects(line: StoryLine): void {
  if (line.zone && line.zone !== currentZoneId) switchZone(line.zone);
  if (line.sfx) audioManager.playSfx(line.sfx);
  if (line.bgm) audioManager.playBgm(line.bgm);
  if (line.fx === 'twilight_tint') twilightTint = true;
  if (line.fx === 'clear_tint') twilightTint = false;
  if (line.fx === 'cutscene_lapush_quorum') showCutscene('lapush_quorum');
  if (line.fx === 'cutscene_belle_epoque') showCutscene('belle_epoque');
  if (line.fx === 'cutscene_pier_12jan') showCutscene('pier_12jan');
  if (line.fx === 'decompression_tide') activeCutsceneImg = null;
  if (runner.getVar<boolean>('soren_following')) follower.active = true;
  if (runner.getVar<boolean>('festa_liberada')) {
    btnQuickCard.classList.remove('hidden');
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ unlocked: true }));
  }
}

let battleAutoTimer: number | null = null;

function runStoryStep(): void {
  const line = runner.stepLine();
  if (line) {
    handleLineEffects(line);
    if (line.battle && !battle.active) {
      dialogue.hide();
      const finishBattle = () => {
        if (battleAutoTimer) {
          window.clearTimeout(battleAutoTimer);
          battleAutoTimer = null;
        }
        battle.stop();
        if (line.text) {
          dialogue.showLine(line, () => runStoryStep());
        } else {
          runStoryStep();
        }
      };
      battle.start(line.battle, Boolean(runner.getVar('seen_genocide_fakeout')), () => {
        finishBattle();
      });
      battleAutoTimer = window.setTimeout(finishBattle, 4500);
      return;
    }
    if (line.screen === 'envelope_3d') {
      dialogue.hide();
      envelope.show(() => {
        if (currentZoneId !== 'zona4') switchZone('zona4');
        runStoryStep();
      });
      return;
    }
    if (line.text) {
      dialogue.showLine(line, () => runStoryStep());
      return;
    }
    runStoryStep();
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
  if (knot === 'zona2_entrada') switchZone('zona2');
  else if (knot === 'zona3_entrada') switchZone('zona3');
  else if (knot === 'zona4_entrada') switchZone('zona4');
  else if (knot === 'encontro_soren_mare') {
    battle.start('soren', Boolean(runner.getVar('seen_genocide_fakeout')), (act) => {
      battle.stop();
      runner.jumpToKnot('encontro_soren_mare');
      runStoryStep();
      void act;
    });
    return;
  }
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
  const zone = ZONES[currentZoneId];
  let closest: MapObject | null = null;
  let bestDist = 34;
  for (const obj of zone.objects) {
    if (obj.type === 'spawn') continue;
    const d = Math.hypot(obj.x - playerX, obj.y - playerY);
    if (d < bestDist) {
      bestDist = d;
      closest = obj;
    }
  }
  if (closest?.props.knot) {
    startKnot(closest.props.knot);
  } else if (currentZoneId === 'zona4' && runner.getVar<boolean>('festa_liberada')) {
    startKnot('festa_livre_hub');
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
  switchZone('zona4');
  runner.jumpToKnot('festa_livre_hub');
  btnQuickCard.classList.remove('hidden');
  envelope.show(() => runStoryStep());
});

btnQuickCard.addEventListener('click', () => {
  envelope.show(() => {
    if (!dialogue.isOpen()) {
      runner.jumpToKnot('festa_livre_hub');
      runStoryStep();
    }
  });
});

document.getElementById('btn-biopedex')?.addEventListener('click', () => {
  audioManager.playSfx('menu');
  biopedex.open({
    bioprocessSolve: Boolean(runner.getVar('bioprocess_solve')),
    giftsOpened: openedGifts.size,
    brunoScares: Number(runner.getVar('bruno_scare_count') || 0),
    mollyPets: Number(runner.getVar('molly_pets') || 0),
    festaLiberada: Boolean(runner.getVar('festa_liberada')),
  });
});

document.getElementById('btn-action')?.addEventListener('click', () => {
  interactNearest();
});

// Canvas tap-to-interact directly with NPCs, Soren, Bruno, Molly, and wrapped gifts
canvas.addEventListener('click', (e) => {
  if (dialogue.isOpen() || battle.active) return;
  const rect = canvas.getBoundingClientRect();
  const lx = ((e.clientX - rect.left) / rect.width) * 240;
  const ly = ((e.clientY - rect.top) / rect.height) * 426;
  const zone = ZONES[currentZoneId];
  const camY = Math.max(0, Math.min(zone.height * 16 - 320, playerY - 160));
  const worldY = ly + camY;

  let hit: MapObject | null = null;
  let best = 28;
  for (const obj of zone.objects) {
    if (obj.type === 'spawn') continue;
    const d = Math.hypot(obj.x + 8 - lx, obj.y + 8 - worldY);
    if (d < best) {
      best = d;
      hit = obj;
    }
  }
  if (hit?.props.knot) {
    playerX = Math.max(8, Math.min(216, hit.x));
    playerY = Math.max(8, Math.min(296, hit.y + 18));
    follower.update(playerX, playerY);
    startKnot(hit.props.knot);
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
  const nx = (dx / dist) * clamped;
  const ny = (dy / dist) * clamped;
  joy.dx = dx / dist;
  joy.dy = dy / dist;
  joyKnob.style.transform = `translate(${nx}px, ${ny}px)`;
});

joyZone.addEventListener('pointerup', () => {
  joyOrigin = null;
  joy.dx = 0;
  joy.dy = 0;
  joyKnob.style.transform = 'translate(0, 0)';
});

window.addEventListener('keydown', (e) => {
  keys.add(e.key.toLowerCase());
  if (e.key === 'Enter' || e.key === ' ') {
    interactNearest();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

// Main 60fps Pixel-Perfect Loop
let lastTime = performance.now();
function loop(now: number): void {
  const dt = Math.min(50, now - lastTime);
  lastTime = now;

  let vx = joy.dx;
  let vy = joy.dy;
  if (keys.has('arrowleft') || keys.has('a')) vx -= 1;
  if (keys.has('arrowright') || keys.has('d')) vx += 1;
  if (keys.has('arrowup') || keys.has('w')) vy -= 1;
  if (keys.has('arrowdown') || keys.has('s')) vy += 1;

  if (battle.active) {
    battle.moveSoul(vx * 1.8, vy * 1.8);
    battle.update(dt, Boolean(runner.getVar('bioprocess_solve')));
  } else if (!dialogue.isOpen()) {
    const speed = (dt / 1000) * 68;
    playerMoving = Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1;
    if (Math.abs(vx) > Math.abs(vy)) {
      playerDir = vx < 0 ? 'left' : 'right';
    } else if (Math.abs(vy) > 0.1) {
      playerDir = vy < 0 ? 'up' : 'down';
    }
    playerX = Math.max(8, Math.min(216, playerX + vx * speed));
    playerY = Math.max(8, Math.min(296, playerY + vy * speed));
    follower.update(playerX, playerY);

    // Portal auto-trigger
    const zone = ZONES[currentZoneId];
    for (const obj of zone.objects) {
      if (obj.type === 'portal' && Math.hypot(obj.x - playerX, obj.y - playerY) < 18) {
        if (obj.props.knot) startKnot(obj.props.knot);
        break;
      }
    }
  }

  // Render 240x426 pixel-perfect
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = ENDESGA32.bg;
  ctx.fillRect(0, 0, 240, 426);

  if (battle.active) {
    battle.render(ctx);
  } else {
    const zone = ZONES[currentZoneId];
    const camY = Math.max(0, Math.min(zone.height * 16 - 320, playerY - 160));
    const bioLit = Boolean(runner.getVar('bioprocess_solve')) || currentZoneId === 'zona4';
    renderTilemap(ctx, zone, camY, now, bioLit);

    // Y-sorted renderables for genuine 2.5D RPG depth
    const renderList: Array<{ y: number; draw: () => void }> = [];
    let giftIdx = 0;
    for (const obj of zone.objects) {
      if (obj.type === 'spawn' || obj.type === 'portal' || obj.type === 'trigger') continue;
      const spriteKind = obj.type === 'gift' ? 'gift' : obj.type === 'save_point' ? 'save_point' : obj.props.sprite || obj.name;
      const gIdx = obj.type === 'gift' ? giftIdx++ : 0;
      const isNear = !dialogue.isOpen() && Math.hypot(obj.x - playerX, obj.y - playerY) < 30;
      renderList.push({
        y: obj.y,
        draw: () =>
          drawOverworldCharacter(ctx, spriteKind, obj.x, obj.y - camY, now, {
            opened: openedGifts.has(obj.props.knot || ''),
            giftIndex: gIdx,
            near: isNear,
          }),
      });
    }

    if (follower.active) {
      renderList.push({
        y: follower.y,
        draw: () => drawOverworldCharacter(ctx, 'soren', follower.x, follower.y - camY, now, { moving: playerMoving }),
      });
    }
    renderList.push({
      y: playerY,
      draw: () => drawOverworldCharacter(ctx, 'nathalia', playerX, playerY - camY, now, { moving: playerMoving, dir: playerDir }),
    });

    renderList.sort((a, b) => a.y - b.y);
    for (const item of renderList) item.draw();

    renderAmbientOverlay(ctx, zone, now, bioLit);

    if (activeCutsceneImg && activeCutsceneImg.complete) {
      ctx.drawImage(activeCutsceneImg, 0, 12, 240, 160);
    }
    if (twilightTint) {
      ctx.fillStyle = 'rgba(25, 60, 62, 0.35)';
      ctx.fillRect(0, 0, 240, 426);
    }
  }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
