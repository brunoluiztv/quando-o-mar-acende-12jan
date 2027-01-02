import { ENDESGA32 } from '../engine/palette';
import { drawUiFx, isUiFxReady } from '../engine/uiFxSprites';
import { audioManager } from '../audio/audioManager';

export type BattleKind = 'twilight_owl' | 'quorum_tide' | 'lotr_council' | 'verona_tragedy' | 'molly_gifts';

interface BattleAction {
  label: string;
  gain: number;
  narration: string;
  bossReply: string;
}

export type BattleItemRole = 'attack' | 'regen' | 'shield';

export interface CollectibleBattleItem {
  id: string;
  label: string;
  role: BattleItemRole;
  gain: number;
  heal?: number;
  regenMs?: number;
  narration: string;
  bossReply: string;
}

export const BATTLE_ITEMS_CATALOG: CollectibleBattleItem[] = [
  {
    id: 'frasco_mar',
    label: '🔥 Frasco Mar Brilhante (+50%)',
    role: 'attack',
    gain: 50,
    narration: 'Você ergue o Frasco do Mar Brilhante aceso na praia!',
    bossReply: 'A luz azul da costa inteira entra em sintonia!',
  },
  {
    id: 'pena_estrelas',
    label: '🔥 Pena das Estrelas (+45%)',
    role: 'attack',
    gain: 45,
    narration: 'A pena guia da Gylfie alinha o pulso com as estrelas!',
    bossReply: 'Navegação astronômica impecável na arena!',
  },
  {
    id: 'palheta_jaguar',
    label: '🔥 Palheta & Vinil Indie (+50%)',
    role: 'attack',
    gain: 50,
    narration: 'Acorde limpo da Cidade Baixa ecoando na noite!',
    bossReply: 'Que timbre absurdo! Sintonia lá no alto!',
  },
  {
    id: 'caneta_verona',
    label: '🔥 Caneta Final Feliz (+55%)',
    role: 'attack',
    gain: 55,
    narration: "Você risca o veneno, conserta o correio do Frei Lourenço e escreve 'Final Feliz'.",
    bossReply: 'Mercúcio: "Logística salvando clássicos desde 1597!"',
  },
  {
    id: 'baga_restinga',
    label: '💚 Baga da Restinga (+6 HP + Regen)',
    role: 'regen',
    gain: 20,
    heal: 6,
    regenMs: 6000,
    narration: 'Presente dos bichinhos da praia! +6 HP e regeneração!',
    bossReply: 'Energia fresquinha de férias à beira-mar!',
  },
  {
    id: 'chocolate_charlie',
    label: '💚 Chocolate do Charlie (+8 HP + Regen)',
    role: 'regen',
    gain: 20,
    heal: 8,
    regenMs: 6000,
    narration: 'Gole quente da térmica do Charlie! +8 HP e regen!',
    bossReply: 'Nada bate um chocolate quente contra a neblina!',
  },
  {
    id: 'chimarrao_caetano',
    label: '💚 Chimarrão do Caetano (+8 HP + Regen)',
    role: 'regen',
    gain: 25,
    heal: 8,
    regenMs: 6000,
    narration: 'Chimarrão bem cevado de POA! +8 HP e regeneração!',
    bossReply: 'Fôlego renovado pra seguir o baile!',
  },
  {
    id: 'lembas_athelas',
    label: '💚 Lembas & Athelas (+10 HP + Regen)',
    role: 'regen',
    gain: 25,
    heal: 10,
    regenMs: 6000,
    narration: 'Pão élfico e aroma de Athelas! +10 HP e regeneração!',
    bossReply: 'Gimli: "Uma mordida enche? Eu comi quatro e ainda quero bolo!"',
  },
  {
    id: 'insignia_gahoole',
    label: "🛡️ Insígnia de Ga'Hoole (-50% Dano)",
    role: 'shield',
    gain: 25,
    narration: 'Escudo de vento do Ezylryb! Dano reduzido pela metade!',
    bossReply: 'Asas firmes contra qualquer rajada!',
  },
  {
    id: 'amuleto_quileute',
    label: '🛡️ Amuleto da Fogueira (-50% Dano)',
    role: 'shield',
    gain: 25,
    narration: 'Calor da fogueira de La Push reduz o dano em 50%!',
    bossReply: 'Proteção da costa ativada na arena!',
  },
  {
    id: 'broche_elfico',
    label: '🛡️ Broche de Folha Élfica (-50% Dano)',
    role: 'shield',
    gain: 25,
    narration: 'Não caem facilmente as folhas de Lórien! -50% dano!',
    bossReply: 'O manto élfico amortece os impactos!',
  },
  {
    id: 'mascara_mercuccio',
    label: '🛡️ Máscara de Veludo (-50% Dano)',
    role: 'shield',
    gain: 30,
    narration: 'Bom humor de Mercúcio corta metade do dano!',
    bossReply: 'Nenhum drama atravessa essa defesa!',
  },
];

const FALLBACK_BATTLE_ITEM: CollectibleBattleItem = {
  id: 'brisa_praia',
  label: '💚 Respiro da Brisa (+5 HP)',
  role: 'regen',
  gain: 20,
  heal: 5,
  regenMs: 4000,
  narration: 'Você respira a brisa do mar e recupera o fôlego!',
  bossReply: 'O som das ondas acalma o ritmo.',
};

interface BossConfig {
  title: string;
  sprite: string;
  meterLabel: string;
  acts: BattleAction[];
  items: BattleAction[];
  mercyLine: string;
}

const ZERO_HP_QUOTES: Record<BattleKind, string> = {
  twilight_owl: 'Ezylryb: "Calma lá, garota! Respira fundo — se cansar agora, quem vai aturar o Crepúsculo?"',
  quorum_tide: 'A maré desacelera rindo: "Calma, as colônias já estão quase em sintonia!"',
  lotr_council: 'Gandalf: "Um aniversário nunca termina cedo assim! De pé, viajante!"',
  verona_tragedy: 'Julieta: "Sem drama de 0 HP hoje! Rebota esse turno!"',
  molly_gifts: 'Molly: "Miau! Proibido cansar antes das velas e dos presentes!"',
};

const BOSSES: Record<BattleKind, BossConfig> = {
  twilight_owl: {
    title: 'CORUJÃO CREPÚSCULO & EZYLRYB',
    sprite: 'assets/sprites/boss_twilight_owl.webp',
    meterLabel: 'HARMONIA',
    acts: [
      {
        label: 'A coruja veio antes de 2008!',
        gain: 40,
        narration: 'Você defende o nome original de Ga’Hoole!',
        bossReply: 'Crepúsculo: "2003! DOIS ANOS antes do livro e CINCO antes do filme! Obrigado!"',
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
        label: 'Chá de Ervas + Besouro Tostado',
        gain: 35,
        narration: 'Você serve chá de ervas morno e um petisco digno do Grande Carvalho.',
        bossReply: 'Ezylryb: "Finalmente alguém que entende de gastronomia coruja!"',
      },
      {
        label: 'Partitura 78 BPM',
        gain: 35,
        narration: 'Crepúsculo lê as notas no seu caderno.',
        bossReply: 'Posso tocar isso no meu alaúde depois?',
      },
      {
        label: 'Respiro Profundo (+5 HP)',
        gain: 25,
        narration: 'Você recupera +5 HP ouvindo o mar.',
        bossReply: 'O vento sopra suave entre os pinheiros.',
      },
    ],
    mercyLine: 'Crepúsculo guarda o alaúde: "Asas firmes nos ventos do norte — boa travessia até La Push, Nathália!"',
  },
  quorum_tide: {
    title: 'MARÉ ESCURA DE LA PUSH',
    sprite: 'assets/sprites/boss_quorum_tide.webp',
    meterLabel: 'SINTONIA',
    acts: [
      {
        label: 'Ativar Detecção de Quórum',
        gain: 35,
        narration: 'Você agita a água salina para concentrar os sinais autoindutores.',
        bossReply: 'As colônias percebem que não estão sozinhas!',
      },
      {
        label: 'Sintonizar ondas a 78 BPM',
        gain: 35,
        narration: 'A maré acompanha o pulso da sua respiração.',
        bossReply: 'As colônias começam a responder em coro!',
      },
      {
        label: 'Chamar Soren para sobrevoar',
        gain: 30,
        narration: 'O bater de asas oxigena a crista da onda.',
        bossReply: 'Oxigênio e brilho prontos para reagir!',
      },
    ],
    items: [
      {
        label: 'Frasco do Mar Brilhante',
        gain: 45,
        narration: 'Você derrama a cultura azul da Mesa de Praia!',
        bossReply: 'A enseada inteira responde com luz azul!',
      },
      {
        label: 'Garrafa de Klein (Vidro)',
        gain: 35,
        narration: 'A luz ciano atravessa dentro e fora sem borda.',
        bossReply: 'O mar inteiro reflete o brilho azul!',
      },
      {
        label: 'Brisa Marinha Limpa (+5 HP)',
        gain: 25,
        narration: 'Você refresca o rosto com a brisa do mar.',
        bossReply: 'A maré pulsa em ritmo tranquilo.',
      },
    ],
    mercyLine: 'Toda a enseada acende em azul-ciano bioluminescente!',
  },
  lotr_council: {
    title: 'GANDALF & A COMITIVA',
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
        bossReply: 'Sam: "BA-TA-TAS! E nem um único pedaço de ensopado da Éowyn à vista!"',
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
        bossReply: 'Gimli: "Uma mordida enche? Eu comi quatro e ainda quero bolo!"',
      },
      {
        label: 'Fumaça de Old Toby (+5 HP)',
        gain: 25,
        narration: 'Um sopro aromático da melhor erva da Quarta Sul.',
        bossReply: 'As argolas douradas dão +5 HP de pura calmaria!',
      },
    ],
    mercyLine: 'Gandalf ergue o cajado em luz dourada: "O caminho de Valfenda a Verona está aberto!"',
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
        bossReply: 'Julieta: "Obrigada! Já basta de astronomia barata no Ato II!"',
      },
      {
        label: 'Apontar a escada de madeira',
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
        narration: "Você risca o veneno, conserta o correio do Frei Lourenço e escreve 'Final Feliz'.",
        bossReply: 'Mercúcio: "Logística salvando clássicos desde 1597!"',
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
    mercyLine: 'O roteiro trágico vira convite dourado para o grande encerramento da noite!',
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
        bossReply: 'Miau! (Molly assume postura de CEO do Píer em cima das caixas!)',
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
        bossReply: 'NHAC! (A guarda dos presentes foi subornada com sucesso!)',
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
  private defeatBarEl = document.getElementById('battle-defeat-bar')!;
  private retryBtn = document.getElementById('btn-battle-retry') as HTMLButtonElement;
  private trackpad = document.getElementById('battle-trackpad')!;
  private fightBtn = this.ui.querySelector('[data-act="FIGHT"]') as HTMLButtonElement;
  private mercyBtn = this.ui.querySelector('[data-act="MERCY"]') as HTMLButtonElement;

  public active = false;
  public hp = 20;
  public maxHp = 20;
  public syncPct = 0;

  public kind: BattleKind = 'twilight_owl';
  private phase: 'MENU' | 'SUBMENU' | 'SPEECH' | 'DODGE' | 'DEFEAT_TURN' = 'MENU';
  private fightRenamed = false;
  private fightClicks = 0;
  private soulX = 135;
  private soulY = 229;
  private box = { x: 12, y: 146, w: 246, h: 166 };
  private projectiles: Projectile[] = [];
  private timerMs = 0;
  private phaseTimerMs = 0;
  private invulnMs = 0;
  private dodgeStreak = 0;
  private hitThisTurn = false;
  private narrationText = '';
  private bossReplyText = '';
  private spriteImg: HTMLImageElement | null = null;
  private lastTouch: { x: number; y: number } | null = null;
  private availableItemIds: string[] = [];
  private usedItemsThisBattle = new Set<string>();
  private shieldActive = false;
  private regenRemainingMs = 0;
  private regenAccumMs = 0;
  private onComplete: ((result: { fightAttempted: number; fightRenamed: boolean }) => void) | null = null;

  constructor() {
    this.ui.querySelectorAll<HTMLButtonElement>('.b-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.active || this.phase !== 'MENU') return;
        audioManager.playSfx('menu');
        this.handleMainAct(btn.dataset.act || 'ACT');
      });
    });

    this.retryBtn.addEventListener('click', () => {
      if (!this.active || this.phase !== 'DEFEAT_TURN') return;
      audioManager.playSfx('quorum_chime');
      this.restartTurn();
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
      const dx = (e.clientX - this.lastTouch.x) * 1.25;
      const dy = (e.clientY - this.lastTouch.y) * 1.25;
      this.lastTouch = { x: e.clientX, y: e.clientY };
      this.moveSoul(dx * 0.85, dy * 0.85);
    });

    this.trackpad.addEventListener('pointerup', () => {
      this.lastTouch = null;
    });
  }

  public start(
    kind: BattleKind,
    fightRenamed: boolean,
    collectedItemIds: string[] = [],
    onComplete?: (result: { fightAttempted: number; fightRenamed: boolean }) => void,
  ): void {
    this.kind = kind;
    this.active = true;
    this.hp = 20;
    this.syncPct = 0;
    this.fightRenamed = fightRenamed;
    this.fightClicks = 0;
    this.phase = 'MENU';
    this.soulX = 135;
    this.soulY = 229;
    this.projectiles = [];
    this.timerMs = 0;
    this.phaseTimerMs = 0;
    this.invulnMs = 0;
    this.dodgeStreak = 0;
    this.hitThisTurn = false;
    this.availableItemIds = [...collectedItemIds];
    this.usedItemsThisBattle.clear();
    this.shieldActive = false;
    this.regenRemainingMs = 0;
    this.regenAccumMs = 0;
    this.onComplete = onComplete || null;

    const cfg = BOSSES[kind];
    this.narrationText = `${cfg.title} entra em cena!`;
    this.bossReplyText = '';

    this.fightBtn.textContent = fightRenamed ? 'Só Olhando' : 'Lutar';
    this.mercyBtn.classList.remove('ready');
    this.submenuEl.classList.add('hidden');
    this.defeatBarEl.classList.add('hidden');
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
    this.defeatBarEl.classList.add('hidden');
    this.onComplete = null;
  }

  private restartTurn(): void {
    this.hp = this.maxHp;
    this.invulnMs = 0;
    this.dodgeStreak = 0;
    this.hitThisTurn = false;
    this.regenRemainingMs = 0;
    this.regenAccumMs = 0;
    this.projectiles = [];
    this.phase = 'MENU';
    this.defeatBarEl.classList.add('hidden');
    this.menuEl.classList.remove('hidden');
    this.mercyBtn.classList.toggle('ready', this.syncPct >= 100);
    this.bossReplyText = '';
    this.narrationText =
      this.syncPct >= 100 ? 'Sintonia 100%! Toque em Celebrar dourado!' : 'Turno reiniciado! Escolha Agir ou Mochila.';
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
        this.narrationText = 'Você clicou em Lutar... no aniversário?!';
        this.bossReplyText = 'Ei! Todo mundo aqui trouxe presente!';
        this.enterSpeech();
      } else {
        this.fightRenamed = true;
        this.fightBtn.textContent = 'Só Olhando';
        audioManager.playSfx('tape_rewind');
        this.narrationText = 'FITA REBOBINADA! Lutar virou Só Olhando!';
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
        this.narrationText = `Falta Sintonia (${this.syncPct}%/100%). Use Agir ou Mochila!`;
        this.bossReplyText = 'Ainda não terminamos nossa cena!';
        this.enterSpeech();
      }
      return;
    }

    this.phase = 'SUBMENU';
    this.menuEl.classList.add('hidden');
    this.submenuEl.innerHTML = '';
    this.submenuEl.classList.remove('hidden');

    if (act === 'ACT') {
      for (const item of cfg.acts) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'b-sub-btn';
        b.textContent = item.label;
        b.addEventListener('click', () => {
          audioManager.playSfx('quorum_chime');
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
    } else {
      cfg.items.forEach((bossItem, idx) => {
        const key = `boss_${this.kind}_${idx}`;
        const used = this.usedItemsThisBattle.has(key);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'b-sub-btn';
        b.disabled = used;
        if (used) b.style.opacity = '0.55';
        b.textContent = used ? `✓ ${bossItem.label}` : bossItem.label;
        b.addEventListener('click', () => {
          if (this.usedItemsThisBattle.has(key)) return;
          this.usedItemsThisBattle.add(key);
          audioManager.playSfx('quorum_chime');
          if (bossItem.label.includes('+5 HP')) {
            this.hp = Math.min(this.maxHp, this.hp + 5);
          }
          this.syncPct = Math.min(100, this.syncPct + bossItem.gain);
          if (this.syncPct >= 100) {
            this.mercyBtn.classList.add('ready');
          }
          this.narrationText = bossItem.narration;
          this.bossReplyText = bossItem.bossReply;
          this.submenuEl.classList.add('hidden');
          this.menuEl.classList.remove('hidden');
          this.enterSpeech();
        });
        this.submenuEl.appendChild(b);
      });

      const owned = BATTLE_ITEMS_CATALOG.filter((it) => this.availableItemIds.includes(it.id));
      const bagItems = owned.length > 0 ? owned : [FALLBACK_BATTLE_ITEM];
      for (const item of bagItems) {
        const used = this.usedItemsThisBattle.has(item.id);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'b-sub-btn';
        b.disabled = used;
        if (used) b.style.opacity = '0.55';
        b.textContent = used ? `✓ ${item.label}` : item.label;
        b.addEventListener('click', () => {
          if (this.usedItemsThisBattle.has(item.id)) return;
          this.usedItemsThisBattle.add(item.id);
          audioManager.playSfx('quorum_chime');
          if (item.heal) {
            this.hp = Math.min(this.maxHp, this.hp + item.heal);
          }
          if (item.regenMs) {
            this.regenRemainingMs = item.regenMs;
            this.regenAccumMs = 0;
          }
          if (item.role === 'shield') {
            this.shieldActive = true;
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
    this.phaseTimerMs = 2000;
  }

  private startDodgePhase(): void {
    this.phase = 'DODGE';
    this.phaseTimerMs = 5800;
    this.projectiles = [];
    this.hitThisTurn = false;
    this.soulX = this.box.x + this.box.w / 2;
    this.soulY = this.box.y + this.box.h / 2;
  }

  public moveSoul(dx: number, dy: number): void {
    if (this.phase !== 'DODGE') return;
    this.soulX = Math.max(this.box.x + 8, Math.min(this.box.x + this.box.w - 8, this.soulX + dx));
    this.soulY = Math.max(this.box.y + 8, Math.min(this.box.y + this.box.h - 8, this.soulY + dy));
  }

  public update(dtMs: number, bioluminescent: boolean): void {
    if (!this.active) return;
    this.timerMs += dtMs;
    if (this.invulnMs > 0) this.invulnMs = Math.max(0, this.invulnMs - dtMs);

    if (this.phase === 'SPEECH') {
      this.phaseTimerMs -= dtMs;
      if (this.phaseTimerMs <= 0) {
        if (this.syncPct >= 100) {
          this.phase = 'MENU';
          this.narrationText = 'Sintonia 100%! Toque em Celebrar dourado!';
        } else {
          this.startDodgePhase();
        }
      }
      return;
    }

    if (this.phase !== 'DODGE') return;

    if (this.regenRemainingMs > 0) {
      const step = Math.min(dtMs, this.regenRemainingMs);
      this.regenRemainingMs -= step;
      this.regenAccumMs += step;
      while (this.regenAccumMs >= 1000) {
        this.regenAccumMs -= 1000;
        this.hp = Math.min(this.maxHp, this.hp + 2);
      }
    }

    // Boss-specific projectile spawning inside enlarged 2x arena
    if (Math.random() < 0.095) {
      const healChance = bioluminescent ? 0.42 : 0.22;
      const isHeal = Math.random() < healChance;
      if (this.kind === 'verona_tragedy') {
        const veronaHeal = isHeal || (this.syncPct >= 65 && Math.random() < 0.35);
        this.projectiles.push({
          x: this.box.x + 14 + Math.random() * (this.box.w - 28),
          y: this.box.y + 6,
          vx: (Math.random() - 0.5) * 0.55,
          vy: 0.9 + Math.random() * 0.45,
          heal: veronaHeal,
          sparkle: false,
          color: veronaHeal ? ENDESGA32.gold : ENDESGA32.blossom,
        });
      } else if (this.kind === 'lotr_council') {
        const isRing = Math.random() < 0.45;
        const fromLeft = Math.random() < 0.5;
        const fireworkHeal = isHeal || (this.syncPct >= 60 && Math.random() < 0.25);
        this.projectiles.push({
          x: isRing
            ? fromLeft
              ? this.box.x + 6
              : this.box.x + this.box.w - 6
            : this.box.x + 16 + Math.random() * (this.box.w - 32),
          y: isRing ? this.box.y + 16 + Math.random() * (this.box.h - 32) : this.box.y + 6,
          vx: isRing ? (fromLeft ? 0.95 : -0.95) : (Math.random() - 0.5) * 0.9,
          vy: isRing ? Math.sin(this.timerMs / 210) * 0.4 : 0.85 + Math.random() * 0.45,
          heal: fireworkHeal,
          sparkle: !isRing,
          color: fireworkHeal ? ENDESGA32.cyanGlow : isRing ? ENDESGA32.sandLight : ENDESGA32.gold,
        });
      } else if (this.kind === 'quorum_tide') {
        const fromLeft = Math.random() < 0.5;
        const canLight = Math.random() < 0.45;
        this.projectiles.push({
          x: fromLeft ? this.box.x + 6 : this.box.x + this.box.w - 6,
          y: this.box.y + 14 + Math.random() * (this.box.h - 28),
          vx: fromLeft ? 0.92 : -0.92,
          vy: (Math.random() - 0.5) * 0.45,
          heal: canLight,
          sparkle: canLight,
          color: canLight ? ENDESGA32.cyanGlow : ENDESGA32.slate,
        });
      } else {
        const fromLeft = Math.random() < 0.5;
        this.projectiles.push({
          x: fromLeft ? this.box.x + 6 : this.box.x + this.box.w - 6,
          y: this.box.y + 14 + Math.random() * (this.box.h - 28),
          vx: fromLeft ? 1.05 : -1.05,
          vy: Math.sin(this.timerMs / 240) * 0.55,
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
      if (Math.hypot(p.x - this.soulX, p.y - this.soulY) < 11) {
        if (p.heal) {
          this.hp = Math.min(this.maxHp, this.hp + 2);
          if (p.sparkle) {
            this.syncPct = Math.min(100, this.syncPct + 5);
            if (this.syncPct >= 100) this.mercyBtn.classList.add('ready');
          }
          audioManager.playSfx('quorum_chime');
        } else if (this.invulnMs <= 0) {
          const dmg = this.shieldActive ? 2 : 4;
          this.hp = Math.max(0, this.hp - dmg);
          this.invulnMs = 650;
          this.dodgeStreak = 0;
          this.hitThisTurn = true;
          this.narrationText = 'SEQUÊNCIA QUEBRADA!';
          audioManager.playSfx('metal_clink');
        }
        this.projectiles.splice(i, 1);
        continue;
      }
      if (
        p.x < this.box.x - 12 ||
        p.x > this.box.x + this.box.w + 12 ||
        p.y < this.box.y - 12 ||
        p.y > this.box.y + this.box.h + 12
      ) {
        this.projectiles.splice(i, 1);
      }
    }

    // Check HP <= 0 BEFORE phaseTimerMs <= 0 so 0 HP on final frame never slips past defeat state
    if (this.hp <= 0) {
      this.phase = 'DEFEAT_TURN';
      this.projectiles = [];
      this.bossReplyText = ZERO_HP_QUOTES[this.kind];
      this.narrationText = '0 HP! Mas ninguém fica fora da festa.';
      this.menuEl.classList.add('hidden');
      this.submenuEl.classList.add('hidden');
      this.defeatBarEl.classList.remove('hidden');
      return;
    }

    this.phaseTimerMs -= dtMs;
    if (this.phaseTimerMs <= 0) {
      this.phase = 'MENU';
      this.projectiles = [];
      if (!this.hitThisTurn) {
        this.dodgeStreak++;
        this.syncPct = Math.min(100, this.syncPct + 5);
        if (this.syncPct >= 100) this.mercyBtn.classList.add('ready');
        this.narrationText =
          this.syncPct >= 100
            ? 'Sintonia 100%! Toque em Celebrar para celebrar!'
            : `Sequência ${this.dodgeStreak}x! (+5% Sintonia)`;
      } else {
        this.narrationText =
          this.syncPct >= 100
            ? 'Sintonia 100%! Toque em Celebrar para celebrar!'
            : 'Sua vez! Escolha Agir ou Mochila.';
      }
    }
  }

  private renderUpperBackdrop(ctx: CanvasRenderingContext2D): void {
    const t = this.timerMs;
    const stars = (n: number, col: string) => {
      for (let i = 0; i < n; i++) {
        if (Math.sin(t / 400 + i * 1.9) < -0.4) continue;
        ctx.fillStyle = col;
        ctx.fillRect((i * 53 + 17) % 262, (i * 29 + 5) % 70, 1, 1);
      }
    };
    if (this.kind === 'twilight_owl') {
      stars(18, ENDESGA32.mistLight);
      drawUiFx(ctx, 'moon_crescent', 94, 10, 16, 16);
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(0, 96, 270, 12);
      ctx.fillStyle = ENDESGA32.pineDark;
      for (let x = 0; x < 270; x += 14) {
        const h = 10 + ((x * 7) % 9);
        for (let k = 0; k < h; k++) {
          const w = Math.max(1, Math.round((k / h) * 5));
          ctx.fillRect(x + 6 - w, 106 - h + k, w * 2, 1);
        }
      }
    } else if (this.kind === 'quorum_tide') {
      stars(14, ENDESGA32.mistLight);
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(0, 84, 270, 24);
      ctx.fillStyle = ENDESGA32.seaDeep;
      ctx.fillRect(0, 92, 270, 16);
      for (let i = 0; i < 12; i++) {
        const gx = Math.floor((i * 41 + t * 0.02) % 270);
        ctx.fillStyle = i % 3 === 0 ? ENDESGA32.white : ENDESGA32.cyanGlow;
        ctx.fillRect(gx, 94 + (i % 4) * 3, 4, 1);
      }
    } else if (this.kind === 'lotr_council') {
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(0, 88, 270, 20);
      ctx.fillStyle = ENDESGA32.slate;
      for (const ax of [118, 196]) {
        ctx.fillRect(ax, 40, 4, 68);
        ctx.fillRect(ax + 56, 40, 4, 68);
        for (let k = 0; k < 30; k++) {
          const yy = 40 - Math.round(Math.sin((k / 29) * Math.PI) * 14);
          ctx.fillRect(ax + k * 2, yy, 2, 2);
        }
      }
      for (let i = 0; i < 10; i++) {
        const fx = Math.round((i * 37 + Math.sin(t / 700 + i) * 10 + 270) % 270);
        const fy = Math.round(20 + ((i * 23) % 70) + Math.cos(t / 600 + i) * 4);
        ctx.fillStyle = i % 2 ? ENDESGA32.gold : ENDESGA32.cyanGlow;
        ctx.fillRect(fx, fy, 1, 1);
      }
    } else if (this.kind === 'verona_tragedy') {
      stars(12, ENDESGA32.mistMid);
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(0, 92, 270, 16);
      ctx.fillStyle = ENDESGA32.velvet;
      ctx.fillRect(0, 90, 270, 2);
      for (let x = 4; x < 270; x += 10) {
        ctx.fillRect(x, 94, 3, 10);
        ctx.fillRect(x - 1, 96, 5, 2);
      }
      for (const lx of [112, 180, 250]) {
        const on = Math.sin(t / 300 + lx) > -0.6;
        ctx.fillStyle = 'rgba(254, 174, 52, 0.18)';
        ctx.fillRect(lx - 3, 74, 7, 7);
        ctx.fillStyle = on ? ENDESGA32.gold : ENDESGA32.amber;
        ctx.fillRect(lx - 1, 76, 3, 3);
      }
    } else {
      stars(16, ENDESGA32.mistLight);
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(0, 98, 270, 10);
      for (let x = 6; x < 270; x += 18) {
        const yy = 8 + Math.round(Math.sin(x * 0.11) * 2);
        ctx.fillStyle = ENDESGA32.slate;
        ctx.fillRect(x, yy - 1, 18, 1);
        ctx.fillStyle = Math.sin(t / 280 + x) > 0 ? ENDESGA32.gold : ENDESGA32.amber;
        ctx.fillRect(x + 8, yy, 2, 3);
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    const cfg = BOSSES[this.kind];
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 270, 480);
    this.renderUpperBackdrop(ctx);

    // Animated Boss Sprite (96x96 at y=8..104)
    const bob = Math.round(Math.sin(this.timerMs / 220) * 2);
    if (this.spriteImg && this.spriteImg.complete && this.spriteImg.naturalWidth > 0) {
      ctx.drawImage(this.spriteImg, 14, 8 + bob, 96, 96);
    }

    // Boss Speech Bubble or Sync Meter (right of boss sprite, y=10..100)
    if (this.bossReplyText && (this.phase === 'SPEECH' || this.phase === 'DODGE' || this.phase === 'DEFEAT_TURN')) {
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(124, 12, 134, 82);
      ctx.strokeStyle = ENDESGA32.cyanGlow;
      ctx.lineWidth = 2;
      ctx.strokeRect(124, 12, 134, 82);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.font = '8px PixelUI, monospace';
      const words = this.bossReplyText.split(' ');
      let line = '';
      let ly = 26;
      for (const w of words) {
        if ((line + ' ' + w).length > 18) {
          ctx.fillText(line.trim(), 130, ly, 122);
          line = w + ' ';
          ly += 12;
        } else {
          line += w + ' ';
        }
      }
      if (line.trim()) ctx.fillText(line.trim(), 130, ly, 122);
    } else {
      ctx.fillStyle = ENDESGA32.gold;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText(cfg.meterLabel, 128, 28);
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(128, 36, 126, 12);
      ctx.fillStyle = this.syncPct >= 100 ? ENDESGA32.gold : ENDESGA32.cyanGlow;
      ctx.fillRect(128, 36, Math.round((this.syncPct / 100) * 126), 12);
      ctx.strokeStyle = ENDESGA32.white;
      ctx.lineWidth = 1;
      ctx.strokeRect(128, 36, 126, 12);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillText(`${this.syncPct}%`, 178, 62);
      if (this.dodgeStreak > 0) {
        ctx.fillStyle = ENDESGA32.healGreen;
        ctx.fillText(`Sequência: ${this.dodgeStreak}x`, 128, 80);
      }
      if (this.shieldActive) {
        ctx.fillStyle = ENDESGA32.cyanGlow;
        ctx.fillText('ESCUDO -50%', 128, 94);
      }
      if (this.regenRemainingMs > 0) {
        ctx.fillStyle = ENDESGA32.healGreen;
        ctx.fillText('REGEN +HP', 198, 94);
      }
    }

    // Narration bar at y = 116
    ctx.fillStyle = ENDESGA32.sandLight;
    ctx.font = '8px PixelUI, monospace';
    ctx.fillText(this.narrationText, 14, 116, 242);

    // HP Bar at y = 130..138
    ctx.fillStyle = ENDESGA32.white;
    ctx.fillText(`NATHÁLIA HP ${this.hp}/${this.maxHp}`, 14, 137);
    ctx.fillStyle = ENDESGA32.crimsonDark;
    ctx.fillRect(156, 130, 98, 8);
    ctx.fillStyle = this.hp <= 4 ? ENDESGA32.alertOrange : ENDESGA32.gold;
    ctx.fillRect(156, 130, Math.round((this.hp / this.maxHp) * 98), 8);

    // 2x Arena Box (x=12, y=146, w=246, h=166 -> bottom y=312)
    const beat = Math.sin((this.timerMs / 1000) * ((124 / 60) * Math.PI * 2));
    ctx.strokeStyle = beat > 0.6 ? ENDESGA32.cyanGlow : ENDESGA32.white;
    ctx.lineWidth = 2;
    ctx.strokeRect(this.box.x, this.box.y, this.box.w, this.box.h);

    if (this.phase === 'DODGE') {
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(this.box.x + 1, this.box.y + 1, this.box.w - 2, this.box.h - 2);
      // 2x HD thematic projectiles
      for (const p of this.projectiles) {
        const px = Math.round(p.x);
        const py = Math.round(p.y);
        const fxName = p.heal
          ? 'proj_heal'
          : this.kind === 'lotr_council'
            ? p.sparkle ? 'proj_star' : 'proj_ring'
            : this.kind === 'twilight_owl'
              ? 'proj_feather'
              : this.kind === 'verona_tragedy'
                ? 'proj_rose'
                : this.kind === 'quorum_tide'
                  ? 'proj_wave'
                  : 'proj_gift_paw';
        const fw = p.heal ? 10 : 12;
        const fh = p.heal ? 10 : fxName === 'proj_wave' ? 10 : 12;
        if (drawUiFx(ctx, fxName, px - fw / 2, py - fh / 2, fw, fh)) continue;
        ctx.fillStyle = ENDESGA32.bg;
        ctx.fillRect(px - 5, py - 5, 10, 10);
        ctx.fillStyle = p.color;
        if (p.heal) {
          ctx.fillRect(px - 4, py - 2, 8, 4);
          ctx.fillRect(px - 2, py - 4, 4, 8);
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(px - 1, py - 1, 2, 2);
        } else if (this.kind === 'lotr_council' && !p.sparkle) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(px - 4, py - 4, 8, 8);
        } else if (this.kind === 'lotr_council' && p.sparkle) {
          ctx.fillRect(px - 1, py - 5, 2, 10);
          ctx.fillRect(px - 5, py - 1, 10, 2);
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(px - 2, py - 2, 4, 4);
        } else if (this.kind === 'twilight_owl') {
          ctx.fillRect(px - 4, py - 5, 4, 9);
          ctx.fillRect(px, py - 3, 4, 6);
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(px - 2, py - 3, 2, 5);
        } else if (this.kind === 'verona_tragedy') {
          ctx.fillRect(px - 4, py - 3, 8, 7);
          ctx.fillStyle = ENDESGA32.crimsonDark;
          ctx.fillRect(px - 2, py - 1, 4, 3);
        } else if (this.kind === 'quorum_tide') {
          ctx.fillRect(px - 5, py - 3, 10, 6);
          ctx.fillStyle = ENDESGA32.mistLight;
          ctx.fillRect(px - 3, py - 2, 6, 2);
        } else {
          ctx.fillRect(px - 4, py - 4, 8, 8);
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(px - 2, py - 2, 3, 3);
        }
      }

      // 14x14 Heart Soul (blinks when invulnerable)
      const blinkHide = this.invulnMs > 0 && Math.floor(this.invulnMs / 75) % 2 === 0;
      if (!blinkHide) {
        const sx = Math.round(this.soulX);
        const sy = Math.round(this.soulY);
        const heartColor = this.kind === 'quorum_tide' ? ENDESGA32.cyanGlow : ENDESGA32.soulRed;
        if (this.shieldActive) {
          ctx.globalAlpha = 0.75 + 0.25 * Math.sin(this.timerMs / 140);
          drawUiFx(ctx, 'soul_shield_ring', sx - 9, sy - 9, 18, 18);
          ctx.globalAlpha = 1;
        }
        if (this.regenRemainingMs > 0) {
          const a = this.timerMs / 260;
          drawUiFx(ctx, 'soul_regen_spark', sx + Math.cos(a) * 11 - 4, sy + Math.sin(a) * 11 - 4, 8, 8);
          drawUiFx(ctx, 'soul_regen_spark', sx - Math.cos(a) * 11 - 4, sy - Math.sin(a) * 11 - 4, 8, 8);
        }
        const heartFx = this.kind === 'quorum_tide' ? 'soul_heart_cyan' : 'soul_heart_red';
        if (isUiFxReady() && drawUiFx(ctx, heartFx, sx - 7, sy - 7, 14, 14)) {
          // HD heart drawn
        } else {
        ctx.fillStyle = ENDESGA32.bg;
        ctx.fillRect(sx - 7, sy - 6, 6, 5);
        ctx.fillRect(sx + 1, sy - 6, 6, 5);
        ctx.fillRect(sx - 7, sy - 2, 14, 5);
        ctx.fillRect(sx - 5, sy + 3, 10, 3);
        ctx.fillRect(sx - 2, sy + 6, 4, 2);

        ctx.fillStyle = heartColor;
        ctx.fillRect(sx - 6, sy - 5, 5, 4);
        ctx.fillRect(sx + 1, sy - 5, 5, 4);
        ctx.fillRect(sx - 6, sy - 1, 12, 4);
        ctx.fillRect(sx - 4, sy + 3, 8, 2);
        ctx.fillRect(sx - 2, sy + 5, 4, 2);

        ctx.fillStyle = ENDESGA32.white;
        ctx.fillRect(sx - 4, sy - 4, 2, 2);
        }
      }
    } else if (this.phase === 'DEFEAT_TURN') {
      ctx.fillStyle = ENDESGA32.gold;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText('OPS! 0 HP!', 98, 212);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText('Toque em "Recomeçar Turno" abaixo.', 42, 236);
    } else {
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText(
        this.phase === 'SPEECH' ? 'Toque abaixo para esquivar...' : 'Escolha sua ação abaixo!',
        64,
        232,
      );
    }
  }
}
