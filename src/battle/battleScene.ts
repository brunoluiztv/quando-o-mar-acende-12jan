import { ENDESGA32 } from '../engine/palette';
import { audioManager } from '../audio/audioManager';

export type BattleKind = 'twilight_owl' | 'quorum_tide' | 'lotr_council' | 'verona_tragedy' | 'molly_gifts';

interface BattleAction {
  label: string;
  gain: number;
  narration: string;
  bossReply: string;
}

interface BossConfig {
  title: string;
  sprite: string;
  meterLabel: string;
  acts: BattleAction[];
  items: BattleAction[];
  mercyLine: string;
}

const BOSSES: Record<BattleKind, BossConfig> = {
  twilight_owl: {
    title: 'CORUJÃO TWILIGHT & EZYLRYB',
    sprite: 'assets/sprites/boss_twilight_owl.webp',
    meterLabel: 'HARMONIA',
    acts: [
      {
        label: 'A coruja veio antes de 2008!',
        gain: 40,
        narration: 'Você defende o nome original de Ga’Hoole!',
        bossReply: 'ATÉ QUE ENFIM alguém com cultura literária!',
      },
      {
        label: 'Afinar o alaúde do bardo',
        gain: 35,
        narration: 'Você ajusta a corda Sol com ouvido clínico.',
        bossReply: 'Hmm! Esse acorde ficou digno do Grande Carvalho!',
      },
      {
        label: 'Confiar na moela (Ezylryb)',
        gain: 40,
        narration: 'Você fecha os olhos e sente a corrente de vento.',
        bossReply: 'Ezylryb: "Agora sim, garota! Sem pensar demais!"',
      },
    ],
    items: [
      {
        label: 'Semente de Lua + Café',
        gain: 35,
        narration: 'Você oferece um café quentinho pro Ezylryb.',
        bossReply: 'Ezylryb: "Aprovado. Melhor que besouro assado!"',
      },
      {
        label: 'Partitura 78 BPM',
        gain: 35,
        narration: 'Twilight lê as notas no seu caderno.',
        bossReply: 'Posso tocar isso no meu alaúde depois?',
      },
      {
        label: 'Respiro Profundo',
        gain: 25,
        narration: 'Você recupera +5 HP ouvindo o mar.',
        bossReply: 'O vento sopra suave entre os pinheiros.',
      },
    ],
    mercyLine: 'Twilight guarda o alaúde: "Voe conosco para La Push, Nathália!"',
  },
  quorum_tide: {
    title: 'MARÉ ESCURA (Aliivibrio fischeri)',
    sprite: 'assets/sprites/boss_quorum_tide.webp',
    meterLabel: 'QUÓRUM',
    acts: [
      {
        label: 'Aproximar colônias no escuro',
        gain: 35,
        narration: 'Você agita suavemente a água salina.',
        bossReply: '...Sinais de AHL detectados na superfície!',
      },
      {
        label: 'Sintonizar ondas a 78 BPM',
        gain: 35,
        narration: 'A maré acompanha o pulso da sua respiração.',
        bossReply: 'As bactérias começam a responder em coro!',
      },
      {
        label: 'Chamar Soren para sobrevoar',
        gain: 30,
        narration: 'O bater de asas oxigena a crista da onda.',
        bossReply: 'Oxigênio + luciferina prontos para reagir!',
      },
    ],
    items: [
      {
        label: 'Micropipeta P200 + AHL',
        gain: 45,
        narration: 'Você pipeta 200 µL de AHL no Meio Marinho 20 g/L!',
        bossReply: 'Operon luxCDABEG dispara em 450–490 nm!',
      },
      {
        label: 'Garrafa de Klein (Vidro)',
        gain: 35,
        narration: 'A luz ciano atravessa dentro e fora sem borda.',
        bossReply: 'O mar inteiro reflete o brilho azul!',
      },
      {
        label: 'Água Salina Estéril (+5 HP)',
        gain: 25,
        narration: 'Você refresca o rosto com brisa limpa.',
        bossReply: 'A maré pulsa em ritmo tranquilo.',
      },
    ],
    mercyLine: 'Toda a enseada acende em azul-ciano bioluminescente!',
  },
  lotr_council: {
    title: 'GANDALF & A SOCIEDADE DO PÍER',
    sprite: 'assets/sprites/boss_lotr_council.webp',
    meterLabel: 'AMIZADE',
    acts: [
      {
        label: "Dizer 'Mellon' (Amigo)",
        gain: 40,
        narration: 'Você pronuncia a palavra élfica diante da pedra!',
        bossReply: 'Gandalf: "Um mago nunca se atrasa — e uma amiga muito menos!"',
      },
      {
        label: 'Provar ensopado de batatas do Sam',
        gain: 35,
        narration: 'Ba-ta-tas cozidas, amassadas e num ensopado quente!',
        bossReply: 'Sam: "Nada supera o sabor do Condado num 12/01!"',
      },
      {
        label: 'Acender fogos de dragão com Gandalf',
        gain: 40,
        narration: 'Faíscas douradas e dragões sobem sobre as árvores!',
        bossReply: 'Gandalf solta uma argola de fumaça em forma de navio!',
      },
    ],
    items: [
      {
        label: 'Folhas de Athelas',
        gain: 40,
        narration: 'Aragorn sorri ao ver sua técnica de extração botânica.',
        bossReply: 'Athelas libera aroma doce que renova toda a comitiva!',
      },
      {
        label: 'Pão de Lembas',
        gain: 35,
        narration: 'Uma mordida já sustenta a viagem até Verona.',
        bossReply: 'Legolas e Gimli concordam num raro empate de apetite!',
      },
      {
        label: 'Fumaça de Old Toby (+5 HP)',
        gain: 25,
        narration: 'Um sopro aromático da melhor erva da Quarta Sul.',
        bossReply: 'As argolas douradas dão +5 HP de pura calmaria!',
      },
    ],
    mercyLine: 'Gandalf ergue o cajado em luz dourada: "O caminho de Valfenda ao Píer está aberto!"',
  },
  verona_tragedy: {
    title: 'ROTEIRO TRÁGICO DO ATO V',
    sprite: 'assets/sprites/boss_verona_tragedy.webp',
    meterLabel: 'COMÉDIA',
    acts: [
      {
        label: 'Cortar jura pela lua inconstante',
        gain: 40,
        narration: 'Julieta sorri: "Finalmente alguém leu o Ato II!"',
        bossReply: 'Sem juras dramáticas! Hoje é aniversário!',
      },
      {
        label: 'Apontar a escada de 3 degraus',
        gain: 40,
        narration: 'Mercúcio aponta a escada bem ao lado do Romeu.',
        bossReply: 'Romeu: "Ela estava ali o tempo todo?!"',
      },
      {
        label: 'Jogar confete dourado no palco',
        gain: 35,
        narration: 'A plateia inteira aplaude de pé!',
        bossReply: 'Julieta: "Tragédia oficialmente cancelada!"',
      },
    ],
    items: [
      {
        label: 'Caneta de Final Feliz',
        gain: 45,
        narration: 'Você risca o veneno e escreve "Festa no Píer".',
        bossReply: 'Mercúcio: "Melhor revisão editorial do século!"',
      },
      {
        label: 'Claquete da Lagartixa',
        gain: 35,
        narration: 'CORTA! Cena regravada com risadas.',
        bossReply: 'Julieta manda beijo direto pra câmera!',
      },
      {
        label: 'Chocolate Quente (+5 HP)',
        gain: 25,
        narration: 'Charlie emprestou a térmica pro teatro.',
        bossReply: 'Até o Romeu aceitou um gole!',
      },
    ],
    mercyLine: 'O roteiro trágico vira convite dourado para o Píer 12/01!',
  },
  molly_gifts: {
    title: 'MOLLY, GUARDIÃ DOS PRESENTES',
    sprite: 'assets/sprites/boss_molly_gifts.webp',
    meterLabel: 'RONRONO',
    acts: [
      {
        label: 'Fazer cafuné no queixo da Molly',
        gain: 40,
        narration: 'Molly fecha os olhinhos amarelos enormes!',
        bossReply: 'Prrrrrrrr... miau~ (Mais, humana!)',
      },
      {
        label: 'Elogiar a coleira vermelha',
        gain: 35,
        narration: 'Você diz que ela é a dona oficial do píer.',
        bossReply: 'Miau! (Postura majestosa sobre a caixa!)',
      },
      {
        label: 'Balançar fita dourada no ar',
        gain: 40,
        narration: 'Molly dá um bote fofo e cai amassando pãozinho!',
        bossReply: 'Prrr-miau! (Aprovada para os presentes!)',
      },
    ],
    items: [
      {
        label: 'Petisco de Salmão 12/01',
        gain: 45,
        narration: 'Bruno tinha guardado no bolso do moletom!',
        bossReply: 'NHAC! Molly ronrona em volume máximo!',
      },
      {
        label: 'Bolinha de Papel de Presente',
        gain: 35,
        narration: 'Você joga a bolinha brilhante no deck.',
        bossReply: 'Molly sai patinando feliz pela madeira!',
      },
      {
        label: 'Carinho Duplo (+5 HP)',
        gain: 25,
        narration: 'Fofura restaura todas as suas energias.',
        bossReply: 'Prrrrr...',
      },
    ],
    mercyLine: 'Molly se espreguiça e libera as velas e todos os presentes!',
  },
};

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heal: boolean;
  sparkle: boolean;
  color: string;
}

export class BattleScene {
  private ui = document.getElementById('battle-ui')!;
  private menuEl = document.getElementById('battle-menu')!;
  private submenuEl = document.getElementById('battle-submenu')!;
  private trackpad = document.getElementById('battle-trackpad')!;
  private fightBtn = this.ui.querySelector('[data-act="FIGHT"]') as HTMLButtonElement;
  private mercyBtn = this.ui.querySelector('[data-act="MERCY"]') as HTMLButtonElement;

  public active = false;
  public hp = 20;
  public maxHp = 20;
  public syncPct = 0;

  private phase: 'MENU' | 'SUBMENU' | 'SPEECH' | 'DODGE' = 'MENU';
  private kind: BattleKind = 'twilight_owl';
  private fightRenamed = false;
  private fightClicks = 0;
  private soulX = 135;
  private soulY = 235;
  private box = { x: 45, y: 182, w: 180, h: 106 };
  private projectiles: Projectile[] = [];
  private timerMs = 0;
  private phaseTimerMs = 0;
  private narrationText = '';
  private bossReplyText = '';
  private spriteImg: HTMLImageElement | null = null;
  private lastTouch: { x: number; y: number } | null = null;
  private onComplete: ((result: { fightAttempted: number; fightRenamed: boolean }) => void) | null = null;

  constructor() {
    this.ui.querySelectorAll<HTMLButtonElement>('.b-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.active || this.phase !== 'MENU') return;
        audioManager.playSfx('menu');
        this.handleMainAct(btn.dataset.act || 'ACT');
      });
    });

    this.trackpad.addEventListener('pointerdown', (e) => {
      this.trackpad.setPointerCapture(e.pointerId);
      this.lastTouch = { x: e.clientX, y: e.clientY };
      if (this.phase === 'SPEECH') {
        this.startDodgePhase();
      }
    });

    this.trackpad.addEventListener('pointermove', (e) => {
      if (!this.lastTouch || !this.active || this.phase !== 'DODGE') return;
      const dx = (e.clientX - this.lastTouch.x) * 1.2;
      const dy = (e.clientY - this.lastTouch.y) * 1.2;
      this.lastTouch = { x: e.clientX, y: e.clientY };
      this.moveSoul(dx * 0.78, dy * 0.78);
    });

    this.trackpad.addEventListener('pointerup', () => {
      this.lastTouch = null;
    });
  }

  public start(
    kind: BattleKind,
    fightRenamed: boolean,
    onComplete: (result: { fightAttempted: number; fightRenamed: boolean }) => void,
  ): void {
    this.kind = kind;
    this.active = true;
    this.hp = 20;
    this.syncPct = 0;
    this.fightRenamed = fightRenamed;
    this.fightClicks = 0;
    this.phase = 'MENU';
    this.soulX = 135;
    this.soulY = 235;
    this.projectiles = [];
    this.timerMs = 0;
    this.phaseTimerMs = 0;
    this.onComplete = onComplete;

    const cfg = BOSSES[kind];
    this.narrationText = `${cfg.title} entra em cena!`;
    this.bossReplyText = '';

    this.fightBtn.textContent = fightRenamed ? 'SÓ OLHANDO' : 'FIGHT';
    this.mercyBtn.classList.remove('ready');
    this.submenuEl.classList.add('hidden');
    this.menuEl.classList.remove('hidden');

    const img = new Image();
    img.src = cfg.sprite;
    this.spriteImg = img;

    this.ui.classList.remove('hidden');
    void audioManager.playBgm('battle_quorum_groove');
  }

  public stop(): void {
    this.active = false;
    this.ui.classList.add('hidden');
    this.submenuEl.classList.add('hidden');
    this.onComplete = null;
  }

  private handleMainAct(act: string): void {
    const cfg = BOSSES[this.kind];
    if (act === 'FIGHT') {
      this.fightClicks++;
      if (this.fightRenamed) {
        this.narrationText = 'Você só observa com carinho.';
        this.bossReplyText = 'Zero violência no dia 12/01!';
        this.enterSpeech();
        return;
      }
      if (this.fightClicks === 1) {
        audioManager.playSfx('metal_clink');
        this.narrationText = 'Você clicou em FIGHT... no aniversário?!';
        this.bossReplyText = 'Ei! Todo mundo aqui trouxe presente!';
        this.enterSpeech();
      } else {
        this.fightRenamed = true;
        this.fightBtn.textContent = 'SÓ OLHANDO';
        audioManager.playSfx('tape_rewind');
        this.narrationText = 'FITA REBOBINADA! FIGHT virou SÓ OLHANDO!';
        this.bossReplyText = 'Passamos fita crepe nesse botão!';
        this.enterSpeech();
      }
      return;
    }

    if (act === 'MERCY') {
      if (this.syncPct >= 100) {
        audioManager.playSfx('quorum_chime');
        const cb = this.onComplete;
        const clicks = this.fightClicks;
        const renamed = this.fightRenamed;
        this.stop();
        cb?.({ fightAttempted: clicks, fightRenamed: renamed });
      } else {
        this.narrationText = `Falta Sintonia (${this.syncPct}%/100%). Use ACT ou ITEM!`;
        this.bossReplyText = 'Ainda não terminamos nossa cena!';
        this.enterSpeech();
      }
      return;
    }

    const list = act === 'ACT' ? cfg.acts : cfg.items;
    this.phase = 'SUBMENU';
    this.menuEl.classList.add('hidden');
    this.submenuEl.innerHTML = '';
    this.submenuEl.classList.remove('hidden');

    for (const item of list) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'b-sub-btn';
      b.textContent = item.label;
      b.addEventListener('click', () => {
        audioManager.playSfx('quorum_chime');
        if (item.label.includes('+5 HP')) {
          this.hp = Math.min(this.maxHp, this.hp + 5);
        }
        this.syncPct = Math.min(100, this.syncPct + item.gain);
        if (this.syncPct >= 100) {
          this.mercyBtn.classList.add('ready');
        }
        this.narrationText = item.narration;
        this.bossReplyText = item.bossReply;
        this.submenuEl.classList.add('hidden');
        this.menuEl.classList.remove('hidden');
        this.enterSpeech();
      });
      this.submenuEl.appendChild(b);
    }
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'b-sub-btn b-back';
    back.textContent = '← Voltar';
    back.addEventListener('click', () => {
      this.submenuEl.classList.add('hidden');
      this.menuEl.classList.remove('hidden');
      this.phase = 'MENU';
    });
    this.submenuEl.appendChild(back);
  }

  private enterSpeech(): void {
    this.phase = 'SPEECH';
    this.phaseTimerMs = 2100;
  }

  private startDodgePhase(): void {
    this.phase = 'DODGE';
    this.phaseTimerMs = 5800;
    this.projectiles = [];
    this.soulX = 135;
    this.soulY = 235;
  }

  public moveSoul(dx: number, dy: number): void {
    if (this.phase !== 'DODGE') return;
    this.soulX = Math.max(this.box.x + 7, Math.min(this.box.x + this.box.w - 7, this.soulX + dx));
    this.soulY = Math.max(this.box.y + 7, Math.min(this.box.y + this.box.h - 7, this.soulY + dy));
  }

  public update(dtMs: number, bioluminescent: boolean): void {
    if (!this.active) return;
    this.timerMs += dtMs;

    if (this.phase === 'SPEECH') {
      this.phaseTimerMs -= dtMs;
      if (this.phaseTimerMs <= 0) {
        if (this.syncPct >= 100) {
          this.phase = 'MENU';
          this.narrationText = 'Sintonia 100%! Toque em MERCY dourado!';
        } else {
          this.startDodgePhase();
        }
      }
      return;
    }

    if (this.phase !== 'DODGE') return;

    this.phaseTimerMs -= dtMs;
    if (this.phaseTimerMs <= 0) {
      this.phase = 'MENU';
      this.projectiles = [];
      this.narrationText =
        this.syncPct >= 100
          ? 'Sintonia 100%! Toque em MERCY para celebrar!'
          : 'Sua vez! Escolha ACT ou ITEM.';
      return;
    }

    // Boss-specific projectile spawning
    if (Math.random() < 0.085) {
      const isHeal = bioluminescent || this.hp <= 5 || Math.random() < 0.25;
      if (this.kind === 'verona_tragedy') {
        this.projectiles.push({
          x: this.box.x + 12 + Math.random() * (this.box.w - 24),
          y: this.box.y + 4,
          vx: (Math.random() - 0.5) * 0.45,
          vy: 0.75 + Math.random() * 0.35,
          heal: isHeal || this.syncPct >= 65,
          sparkle: false,
          color: isHeal || this.syncPct >= 65 ? ENDESGA32.gold : ENDESGA32.blossom,
        });
      } else if (this.kind === 'lotr_council') {
        const isRing = Math.random() < 0.45;
        const fromLeft = Math.random() < 0.5;
        const fireworkHeal = isHeal || (this.syncPct >= 60 && Math.random() < 0.4);
        this.projectiles.push({
          x: isRing ? (fromLeft ? this.box.x + 4 : this.box.x + this.box.w - 4) : this.box.x + 14 + Math.random() * (this.box.w - 28),
          y: isRing ? this.box.y + 14 + Math.random() * (this.box.h - 28) : this.box.y + 4,
          vx: isRing ? (fromLeft ? 0.78 : -0.78) : (Math.random() - 0.5) * 0.85,
          vy: isRing ? Math.sin(this.timerMs / 210) * 0.35 : 0.72 + Math.random() * 0.4,
          heal: fireworkHeal,
          sparkle: !isRing,
          color: fireworkHeal ? ENDESGA32.cyanGlow : isRing ? ENDESGA32.sandLight : ENDESGA32.gold,
        });
      } else if (this.kind === 'quorum_tide') {
        const fromLeft = Math.random() < 0.5;
        const canLight = Math.random() < 0.5;
        this.projectiles.push({
          x: fromLeft ? this.box.x + 4 : this.box.x + this.box.w - 4,
          y: this.box.y + 12 + Math.random() * (this.box.h - 24),
          vx: fromLeft ? 0.75 : -0.75,
          vy: (Math.random() - 0.5) * 0.35,
          heal: canLight,
          sparkle: canLight,
          color: canLight ? ENDESGA32.cyanGlow : ENDESGA32.slate,
        });
      } else {
        const fromLeft = Math.random() < 0.5;
        this.projectiles.push({
          x: fromLeft ? this.box.x + 4 : this.box.x + this.box.w - 4,
          y: this.box.y + 12 + Math.random() * (this.box.h - 24),
          vx: fromLeft ? 0.9 : -0.9,
          vy: Math.sin(this.timerMs / 250) * 0.45,
          heal: isHeal,
          sparkle: false,
          color: isHeal ? ENDESGA32.healGreen : this.kind === 'molly_gifts' ? ENDESGA32.amber : ENDESGA32.gold,
        });
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * (dtMs / 16);
      p.y += p.vy * (dtMs / 16);
      if (Math.hypot(p.x - this.soulX, p.y - this.soulY) < 8) {
        if (p.heal) {
          this.hp = Math.min(this.maxHp, this.hp + 1);
          if (p.sparkle) {
            this.syncPct = Math.min(100, this.syncPct + 5);
            if (this.syncPct >= 100) this.mercyBtn.classList.add('ready');
          }
          audioManager.playSfx('quorum_chime');
        } else {
          this.hp = Math.max(1, this.hp - 1);
        }
        this.projectiles.splice(i, 1);
        continue;
      }
      if (
        p.x < this.box.x - 10 ||
        p.x > this.box.x + this.box.w + 10 ||
        p.y < this.box.y - 10 ||
        p.y > this.box.y + this.box.h + 10
      ) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    const cfg = BOSSES[this.kind];
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 270, 480);

    // Animated Boss Sprite (128x128)
    const bob = Math.round(Math.sin(this.timerMs / 220) * 2);
    if (this.spriteImg && this.spriteImg.complete) {
      ctx.drawImage(this.spriteImg, 14, 18 + bob, 112, 112);
    }

    // Boss Speech Bubble (right of boss sprite)
    if (this.bossReplyText && (this.phase === 'SPEECH' || this.phase === 'DODGE')) {
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(132, 24, 128, 64);
      ctx.strokeStyle = ENDESGA32.bg;
      ctx.lineWidth = 2;
      ctx.strokeRect(132, 24, 128, 64);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.font = '8px PixelUI, monospace';
      const words = this.bossReplyText.split(' ');
      let line = '';
      let ly = 39;
      for (const w of words) {
        if ((line + ' ' + w).length > 17) {
          ctx.fillText(line.trim(), 138, ly, 116);
          line = w + ' ';
          ly += 12;
        } else {
          line += w + ' ';
        }
      }
      if (line.trim()) ctx.fillText(line.trim(), 138, ly, 116);
    } else {
      // Sync Meter & Title on top right
      ctx.fillStyle = ENDESGA32.gold;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText(cfg.meterLabel, 138, 42);
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(138, 48, 116, 12);
      ctx.fillStyle = this.syncPct >= 100 ? ENDESGA32.gold : ENDESGA32.cyanGlow;
      ctx.fillRect(138, 48, Math.round((this.syncPct / 100) * 116), 12);
      ctx.strokeStyle = ENDESGA32.white;
      ctx.lineWidth = 1;
      ctx.strokeRect(138, 48, 116, 12);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillText(`${this.syncPct}%`, 184, 74);
    }

    // Narration bar above arena
    ctx.fillStyle = ENDESGA32.sandLight;
    ctx.font = '8px PixelUI, monospace';
    ctx.fillText(this.narrationText, 14, 152, 242);

    // HP Bar
    ctx.fillStyle = ENDESGA32.white;
    ctx.fillText(`NATHÁLIA HP ${this.hp}/${this.maxHp}`, 14, 172);
    ctx.fillStyle = ENDESGA32.crimsonDark;
    ctx.fillRect(156, 165, 98, 8);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(156, 165, Math.round((this.hp / this.maxHp) * 98), 8);

    // Arena Box
    const beat = Math.sin((this.timerMs / 1000) * ((124 / 60) * Math.PI * 2));
    ctx.strokeStyle = beat > 0.6 ? ENDESGA32.cyanGlow : ENDESGA32.white;
    ctx.lineWidth = 2;
    ctx.strokeRect(this.box.x, this.box.y, this.box.w, this.box.h);

    if (this.phase === 'DODGE') {
      for (const p of this.projectiles) {
        const px = Math.round(p.x);
        const py = Math.round(p.y);
        ctx.fillStyle = p.color;
        if (p.heal) {
          ctx.fillRect(px - 2, py - 3, 4, 6);
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(px - 1, py - 1, 2, 2);
        } else if (this.kind === 'lotr_council' && !p.sparkle) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1;
          ctx.strokeRect(px - 3, py - 3, 6, 6);
        } else if (this.kind === 'lotr_council' && p.sparkle) {
          ctx.fillRect(px - 1, py - 4, 2, 8);
          ctx.fillRect(px - 4, py - 1, 8, 2);
        } else if (this.kind === 'twilight_owl') {
          ctx.fillRect(px - 2, py - 3, 3, 5);
          ctx.fillRect(px + 1, py - 4, 2, 3);
        } else if (this.kind === 'verona_tragedy') {
          ctx.fillRect(px - 2, py - 2, 5, 4);
        } else {
          ctx.fillRect(px - 2, py - 2, 4, 4);
        }
      }

      const sx = Math.round(this.soulX);
      const sy = Math.round(this.soulY);
      ctx.fillStyle = this.kind === 'quorum_tide' ? ENDESGA32.cyanGlow : ENDESGA32.soulRed;
      ctx.fillRect(sx - 4, sy - 3, 3, 3);
      ctx.fillRect(sx + 1, sy - 3, 3, 3);
      ctx.fillRect(sx - 4, sy, 8, 3);
      ctx.fillRect(sx - 2, sy + 3, 4, 2);
    } else {
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText(
        this.phase === 'SPEECH' ? 'Toque abaixo para esquivar...' : 'Escolha sua ação abaixo!',
        64,
        238,
      );
    }
  }
}
