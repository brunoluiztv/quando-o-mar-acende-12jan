import { PhotoFilterId } from '../minigames/types';

export interface BiopedexState {
  bioprocessCalibrated: boolean;
  bioprocessSolve: boolean;
  giftsOpened: number;
  brunoScares: number;
  mollyPets: number;
  photos: string[];
  savedPhotos: Record<string, PhotoFilterId>;
  discoveredDex: string[];
  ghScores: Record<string, { score: number; rank: string }>;
}

interface DexEntry {
  id: string;
  num: string;
  name: string;
  universe: string;
  ballTop: string;
  ballBot: string;
  ballCore: string;
  portrait: string;
  desc: string;
}

const DEX_ENTRIES: DexEntry[] = [
  {
    id: 'nathalia',
    num: '#01',
    name: 'Nathália',
    universe: 'Praia 12/01',
    ballTop: '#e43b44',
    ballBot: '#ffffff',
    ballCore: '#fee761',
    portrait: 'assets/portraits/nathalia_ironica.webp',
    desc: 'Estudante de Biotecnologia, humor rápido e coração mole por bichinhos.',
  },
  {
    id: 'rowlet',
    num: '#02',
    name: 'Rowlet',
    universe: 'Praia 12/01',
    ballTop: '#e43b44',
    ballBot: '#ffffff',
    ballCore: '#fee761',
    portrait: 'assets/portraits/rowlet_fofo.webp',
    desc: 'Corujinha de gravata de folha que gira a cabeça 180° ao ganhar carinho.',
  },
  {
    id: 'pikachu',
    num: '#03',
    name: 'Pikachu',
    universe: 'Praia 12/01',
    ballTop: '#e43b44',
    ballBot: '#ffffff',
    ballCore: '#fee761',
    portrait: 'assets/portraits/pikachu_faisca.webp',
    desc: 'Solta faíscas alegres na restinga sempre que alguém acende o mar.',
  },
  {
    id: 'eevee',
    num: '#04',
    name: 'Eevee',
    universe: 'Praia 12/01',
    ballTop: '#e43b44',
    ballBot: '#ffffff',
    ballCore: '#fee761',
    portrait: 'assets/portraits/eevee_fofo.webp',
    desc: 'Fofura pura abanando a cauda na areia morna.',
  },
  {
    id: 'soren',
    num: '#05',
    name: 'Soren',
    universe: "Ga'Hoole",
    ballTop: '#c0cbdc',
    ballBot: '#feae34',
    ballCore: '#fee761',
    portrait: 'assets/portraits/soren_feliz.webp',
    desc: 'Guardião Tyto alba do Grande Carvalho — adora cafuné sob o elmo.',
  },
  {
    id: 'gylfie',
    num: '#06',
    name: 'Gylfie',
    universe: "Ga'Hoole",
    ballTop: '#c0cbdc',
    ballBot: '#feae34',
    ballCore: '#fee761',
    portrait: 'assets/portraits/gylfie_estrelas.webp',
    desc: 'Corujinha-duende navegadora das estrelas no bando de Soren.',
  },
  {
    id: 'ezylryb',
    num: '#07',
    name: 'Ezylryb',
    universe: "Ga'Hoole",
    ballTop: '#c0cbdc',
    ballBot: '#feae34',
    ballCore: '#fee761',
    portrait: 'assets/portraits/ezylryb_sabio.webp',
    desc: 'Whiskered Screech Owl caolho, rabugento e mentor que confia na moela.',
  },
  {
    id: 'twilight_coruja',
    num: '#08',
    name: 'Twilight',
    universe: "Ga'Hoole",
    ballTop: '#c0cbdc',
    ballBot: '#feae34',
    ballCore: '#fee761',
    portrait: 'assets/portraits/twilight_bardo.webp',
    desc: 'Corujão bardo do alaúde — estreou em 2003, muito antes de 2008!',
  },
  {
    id: 'edward',
    num: '#09',
    name: 'Edward Cullen',
    universe: 'La Push (2008)',
    ballTop: '#265c42',
    ballBot: '#8b9bb4',
    ballCore: '#2ce8f5',
    portrait: 'assets/portraits/edward_treaty.webp',
    desc: 'Respeita a Linha do Tratado na areia e perde a pose quando Jacob vira lobo fofo.',
  },
  {
    id: 'alice',
    num: '#10',
    name: 'Alice Cullen',
    universe: 'La Push (2008)',
    ballTop: '#265c42',
    ballBot: '#8b9bb4',
    ballCore: '#2ce8f5',
    portrait: 'assets/portraits/alice_visao.webp',
    desc: 'Já previu as 7 caixas de presente e o brilho azul no píer.',
  },
  {
    id: 'bella',
    num: '#11',
    name: 'Bella Swan',
    universe: 'La Push (2008)',
    ballTop: '#265c42',
    ballBot: '#8b9bb4',
    ballCore: '#2ce8f5',
    portrait: 'assets/portraits/bella_ironica.webp',
    desc: 'Cúmplice no humor irônico sob a neblina e filtro azul-esverdeado de 2008.',
  },
  {
    id: 'jacob',
    num: '#12',
    name: 'Jacob Black',
    universe: 'La Push (2008)',
    ballTop: '#265c42',
    ballBot: '#8b9bb4',
    ballCore: '#2ce8f5',
    portrait: 'assets/portraits/jacob_lobo.webp',
    desc: 'Guardião da fogueira que vira um lobão fofo para ganhar carinho da Nathália.',
  },
  {
    id: 'charlie',
    num: '#13',
    name: 'Charlie Swan',
    universe: 'La Push (2008)',
    ballTop: '#265c42',
    ballBot: '#8b9bb4',
    ballCore: '#2ce8f5',
    portrait: 'assets/portraits/charlie_pai.webp',
    desc: 'Garante chocolate quente na térmica e zero drama adolescente.',
  },
  {
    id: 'alvaro_astra',
    num: '#14',
    name: 'Álvaro (Astra Centauri)',
    universe: 'Cidade Baixa',
    ballTop: '#b55088',
    ballBot: '#2ce8f5',
    ballCore: '#fee761',
    portrait: 'assets/portraits/alvaro_astra.webp',
    desc: 'Cabelo longo, maquiagem rock e guitarra tocando Garrafa de Klein.',
  },
  {
    id: 'isabela_astra',
    num: '#15',
    name: 'Isabela (Astra Centauri)',
    universe: 'Cidade Baixa',
    ballTop: '#b55088',
    ballBot: '#2ce8f5',
    ballCore: '#fee761',
    portrait: 'assets/portraits/isabela_astra.webp',
    desc: 'Voz e teclados fazendo o vitral inteiro vibrar em 12/01.',
  },
  {
    id: 'caetano_astra',
    num: '#16',
    name: 'Caetano (Astra Centauri)',
    universe: 'Cidade Baixa',
    ballTop: '#b55088',
    ballBot: '#2ce8f5',
    ballCore: '#fee761',
    portrait: 'assets/portraits/caetano_astra.webp',
    desc: 'Baixo, mechas loiras, cuia de chimarrão e "Amanhã é quarta-feira, minha bacana!"',
  },
  {
    id: 'milena_qeva',
    num: '#17',
    name: 'Milena Vardaramatos (QEVA?)',
    universe: 'Cidade Baixa',
    ballTop: '#b55088',
    ballBot: '#2ce8f5',
    ballCore: '#fee761',
    portrait: 'assets/portraits/milena_qeva.webp',
    desc: 'Voz e guitarra sunburst emocionante em Anjo Azul.',
  },
  {
    id: 'conrad_qeva',
    num: '#18',
    name: 'Conrad Fleck (QEVA?)',
    universe: 'Cidade Baixa',
    ballTop: '#b55088',
    ballBot: '#2ce8f5',
    ballCore: '#fee761',
    portrait: 'assets/portraits/conrad_qeva.webp',
    desc: 'Bateria pulsante e voz em O Tempo nas Minhas Mãos.',
  },
  {
    id: 'vitor_qeva',
    num: '#19',
    name: 'Vitor Pires (QEVA?)',
    universe: 'Cidade Baixa',
    ballTop: '#b55088',
    ballBot: '#2ce8f5',
    ballCore: '#fee761',
    portrait: 'assets/portraits/vitor_qeva.webp',
    desc: 'Baixo marcante, cachos longos e groove da QEVA? no palco.',
  },
  {
    id: 'warpaint',
    num: '#20',
    name: 'Warpaint',
    universe: 'Cidade Baixa',
    ballTop: '#b55088',
    ballBot: '#2ce8f5',
    ballCore: '#fee761',
    portrait: 'assets/portraits/warpaint_emily.webp',
    desc: 'Emily (Jaguar 66), Jenny Lee (Precision Bass), Theresa e Stella em Undertow & Common Blue.',
  },
  {
    id: 'gandalf',
    num: '#21',
    name: 'Gandalf, o Cinzento',
    universe: 'Terra-média',
    ballTop: '#fee761',
    ballBot: '#63c74d',
    ballCore: '#ffffff',
    portrait: 'assets/portraits/gandalf_fogos.webp',
    desc: 'Nunca se atrasa para soltar fogos de dragão em dia de aniversário.',
  },
  {
    id: 'frodo',
    num: '#22',
    name: 'Frodo & Sam',
    universe: 'Terra-média',
    ballTop: '#fee761',
    ballBot: '#63c74d',
    ballCore: '#ffffff',
    portrait: 'assets/portraits/frodo_bolseiro.webp',
    desc: 'Trouxeram pão de Lembas, ensopado de batatas e lealdade do Condado.',
  },
  {
    id: 'aragorn',
    num: '#23',
    name: 'Aragorn, Legolas & Gimli',
    universe: 'Terra-média',
    ballTop: '#fee761',
    ballBot: '#63c74d',
    ballCore: '#ffffff',
    portrait: 'assets/portraits/aragorn_passolargo.webp',
    desc: 'Folhas de athelas e uma contagem competitiva de fatias de bolo.',
  },
  {
    id: 'julieta',
    num: '#24',
    name: 'Julieta & Trupe de Verona',
    universe: 'Verona',
    ballTop: '#e43b44',
    ballBot: '#fee761',
    ballCore: '#ffffff',
    portrait: 'assets/portraits/julieta_afiada.webp',
    desc: 'Cortou a jura pela lua e trocou o Ato V por confete e escada de 3 degraus.',
  },
  {
    id: 'lagartixa',
    num: '#25',
    name: 'Lagartixa Diretora',
    universe: 'Píer 12/01',
    ballTop: '#181425',
    ballBot: '#2ce8f5',
    ballCore: '#fee761',
    portrait: 'assets/portraits/lagartixa_diretora.webp',
    desc: 'Cineasta de boina que garante o clique perfeito em cada capítulo.',
  },
  {
    id: 'molly',
    num: '#26',
    name: 'Molly',
    universe: 'Píer 12/01',
    ballTop: '#181425',
    ballBot: '#2ce8f5',
    ballCore: '#fee761',
    portrait: 'assets/portraits/molly_ronronando.webp',
    desc: 'Gata preta de olhos amarelos e coleira vermelha — guardiã oficial dos presentes.',
  },
  {
    id: 'bruno',
    num: '#27',
    name: 'Bruno Oliveira',
    universe: 'Píer 12/01',
    ballTop: '#181425',
    ballBot: '#2ce8f5',
    ballCore: '#fee761',
    portrait: 'assets/portraits/bruno_sorrindo.webp',
    desc: 'Moletom vermelho de gato, fones no pescoço e o organizador dessa aventura.',
  },
];

const PHOTO_LABELS: Record<string, string> = {
  photo_1: 'Clareira Pokémon (12/01)',
  photo_2: "Voo no Penhasco de Ga'Hoole",
  photo_3: 'Linha do Tratado & La Push (2008)',
  photo_4: 'Palco Vitral — Cidade Baixa',
  photo_5: 'Sacada de Verona sem Tragédia',
  photo_6: 'Turma Toda no Píer Estrelado',
  photo_7: 'Sociedade na Terra-média',
};

const FILTER_LABELS: Record<PhotoFilterId, string> = {
  natural: 'Natural',
  twilight2008: 'Crepúsculo 2008',
  mar_brilhante: 'Mar Brilhante',
};

const TRACK_LABELS: Record<string, string> = {
  astra_garrafa_klein: 'Astra Centauri — Garrafa de Klein',
  pier_jam_pelas_maos: 'Astra Centauri — Pelas Minhas Mãos',
  qeva_anjo_azul: 'QEVA? — Anjo Azul',
  qeva_tempo_maos: 'QEVA? — O Tempo nas Minhas Mãos',
  warpaint_undertow_blue: 'Warpaint — Common Blue',
  warpaint_undertow: 'Warpaint — Undertow',
};

export class BiopedexModal {
  private dialog = document.getElementById('biopedex-dialog') as HTMLDialogElement;
  private content = document.getElementById('biopedex-content')!;
  private tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#biopedex-dialog .tab-btn'));
  private activeTab: 'bio' | 'album' | 'music' = 'bio';
  private lastState: BiopedexState | null = null;

  constructor() {
    document.getElementById('btn-close-biopedex')?.addEventListener('click', () => {
      this.dialog.close();
    });
    for (const tab of this.tabs) {
      tab.addEventListener('click', () => {
        this.activeTab = (tab.dataset.tab as 'bio' | 'album' | 'music') || 'bio';
        this.tabs.forEach((t) => t.classList.toggle('active', t === tab));
        if (this.lastState) this.render();
      });
    }
  }

  public open(state: BiopedexState): void {
    this.lastState = state;
    this.render();
    this.dialog.showModal();
  }

  private render(): void {
    const s = this.lastState;
    if (!s) return;

    if (this.activeTab === 'bio') {
      const discovered = new Set(s.discoveredDex);
      discovered.add('nathalia');
      const foundCount = DEX_ENTRIES.filter((e) => discovered.has(e.id)).length;

      const cardsHtml = DEX_ENTRIES.map((entry) => {
        const isFound = discovered.has(entry.id);
        const ballStyle = `--ball-top:${entry.ballTop};--ball-bot:${entry.ballBot};--ball-core:${entry.ballCore};`;
        if (!isFound) {
          return `
            <div class="dex-card locked">
              <div class="dex-ball-wrap">
                <span class="pokeball-icon" style="${ballStyle}" aria-hidden="true"></span>
              </div>
              <div class="dex-portrait-locked" aria-hidden="true">?</div>
              <div class="dex-info">
                <div class="dex-title">#?? — ???</div>
                <div class="dex-universe">${entry.universe}</div>
                <p class="dex-desc">Encontre na aventura para registrar.</p>
              </div>
            </div>
          `;
        }
        return `
          <div class="dex-card">
            <div class="dex-ball-wrap">
              <span class="pokeball-icon" style="${ballStyle}" aria-hidden="true"></span>
            </div>
            <img class="dex-portrait" src="${entry.portrait}" alt="${entry.name}" />
            <div class="dex-info">
              <div class="dex-title">${entry.num} — ${entry.name}</div>
              <div class="dex-universe">${entry.universe}</div>
              <p class="dex-desc">${entry.desc}</p>
            </div>
          </div>
        `;
      }).join('');

      this.content.innerHTML = `
        <p class="dex-summary">
          Registrados: <strong>${foundCount}/${DEX_ENTRIES.length}</strong> •
          Frasco Mar Brilhante: ${s.bioprocessCalibrated ? 'Pronto' : 'Na praia'} •
          Maré: ${s.bioprocessSolve ? 'Acesa!' : 'Escura'} •
          Presentes: ${s.giftsOpened}/7
        </p>
        <div class="dex-list">${cardsHtml}</div>
      `;
      return;
    }

    if (this.activeTab === 'album') {
      const items = Object.keys(PHOTO_LABELS)
        .map((pid) => {
          const unlocked = s.photos.includes(pid);
          if (!unlocked) {
            return `<div class="album-item"><div>📷 Bloqueada</div><small>${PHOTO_LABELS[pid]}</small></div>`;
          }
          const filter: PhotoFilterId = s.savedPhotos[pid] || 'natural';
          return `
            <div class="album-item">
              <div class="album-photo-wrap filter-${filter}">
                <img src="assets/keepsakes/${pid}.webp" alt="${PHOTO_LABELS[pid]}" />
              </div>
              <small>${PHOTO_LABELS[pid]}</small>
              <span class="album-filter-tag">${FILTER_LABELS[filter]}</span>
            </div>
          `;
        })
        .join('');
      this.content.innerHTML = `
        <p class="dex-summary"><strong>Álbum da Lagartixa Filmes (${s.photos.length}/7):</strong></p>
        <div class="album-grid">${items}</div>
      `;
      return;
    }

    const rows = Object.keys(TRACK_LABELS)
      .map((tid) => {
        const rec = s.ghScores[tid];
        return `<li><strong>${TRACK_LABELS[tid]}:</strong> ${rec ? `${rec.score} pts (Rank ${rec.rank})` : 'Ainda não tocada'}</li>`;
      })
      .join('');
    this.content.innerHTML = `
      <p class="dex-summary"><strong>Setlist & Recordes do Palco (6 Faixas):</strong></p>
      <ul>${rows}</ul>
      <p><small>Dica: você pode tocar ou dançar qualquer uma das 6 músicas no Palco do Cap. 4, no Píer (Cap. 7) ou ouvir pela barra "Tocando agora"!</small></p>
    `;
  }
}
