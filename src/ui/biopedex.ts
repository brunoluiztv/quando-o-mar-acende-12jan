export interface BiopedexState {
  bioprocessCalibrated: boolean;
  bioprocessSolve: boolean;
  giftsOpened: number;
  brunoScares: number;
  mollyPets: number;
  photos: string[];
  ghScores: Record<string, { score: number; rank: string }>;
}

const PHOTO_LABELS: Record<string, string> = {
  photo_1: 'Clareira Pokémon (12/01)',
  photo_2: "Voo no Penhasco de Ga'Hoole",
  photo_3: 'Treaty Line & La Push (2008)',
  photo_4: 'Palco Vitral — Cidade Baixa',
  photo_5: 'Sacada de Verona sem Tragédia',
  photo_6: 'Turma Toda no Píer Estrelado',
  photo_7: 'Sociedade na Terra-média',
};

const TRACK_LABELS: Record<string, string> = {
  astra_garrafa_klein: 'Astra Centauri — Garrafa de Klein',
  warpaint_undertow_blue: 'Warpaint — Common Blue',
  pier_jam_pelas_maos: 'Astra Centauri — Pelas Minhas Mãos',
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
      this.content.innerHTML = `
        <p><strong>Portadora:</strong> Nathália (12 de Janeiro)</p>
        <p><strong>Mochila de Bioprocessos:</strong></p>
        <ul>
          <li><strong>Micropipeta P200 + AHL:</strong> ${s.bioprocessCalibrated ? 'Calibrada (200 µL)' : 'Pendente na Bancada'}</li>
          <li><strong>Meio Marinho 20 g/L NaCl:</strong> <em>Aliivibrio fischeri</em> (450–490 nm)</li>
          <li><strong>Maré Bioluminescente:</strong> ${s.bioprocessSolve ? 'Acesa em toda a costa!' : 'Aguardando cultivo'}</li>
        </ul>
        <p><strong>Ornitódex & Bichinhos (Reg. 12/01):</strong></p>
        <ul>
          <li><strong>Soren (Tyto alba):</strong> Guardião de Ga'Hoole — adora carinho sob o elmo.</li>
          <li><strong>Ezylryb & Twilight:</strong> Mentor caolho & corujão bardo do alaúde.</li>
          <li><strong>Terra-média (Valfenda & Condado):</strong> Gandalf, Frodo, Sam, Aragorn, Legolas & Gimli.</li>
          <li><strong>Rowlet, Pikachu & Eevee:</strong> Turma da restinga.</li>
          <li><strong>Molly:</strong> Gata preta de olhos amarelos — dona oficial do píer.</li>
        </ul>
        <p><strong>Memórias da Noite:</strong> Presentes ${s.giftsOpened}/7 | Sustos no Bruno: ${s.brunoScares} | Cafunés na Molly: ${s.mollyPets}</p>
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
          return `<div class="album-item"><img src="assets/keepsakes/${pid}.webp" alt="${PHOTO_LABELS[pid]}" /><small>${PHOTO_LABELS[pid]}</small></div>`;
        })
        .join('');
      this.content.innerHTML = `
        <p><strong>Álbum da Lagartixa Filmes (${s.photos.length}/7):</strong></p>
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
      <p><strong>Setlist & Recordes (Guitar Hero 12/01):</strong></p>
      <ul>${rows}</ul>
      <p><small>Dica: no Palco do Cap. 4 ou no Píer (Cap. 7), você pode tocar qualquer faixa quantas vezes quiser!</small></p>
    `;
  }
}
