import { playVoiceBlip } from '../audio/voices';
import { StoryChoice, StoryLine } from '../story/inkRunner';

const SPEAKER_NAMES: Record<string, string> = {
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
  molly: 'Molly 🐾',
};

const PORTRAIT_MAP: Record<string, string> = {
  'nathalia:ironica': 'assets/portraits/nathalia_ironica.webp',
  'nathalia:derretida': 'assets/portraits/nathalia_derretida.webp',
  'nathalia:cientista': 'assets/portraits/nathalia_cientista.webp',
  'nathalia:emocionada': 'assets/portraits/nathalia_emocionada.webp',
  'bruno:sorrindo': 'assets/portraits/bruno_sorrindo.webp',
  'bruno:emocionado': 'assets/portraits/bruno_emocionado.webp',
  'bruno:susto_pulo': 'assets/portraits/bruno_susto_pulo.webp',
  'bruno:rindo': 'assets/portraits/bruno_rindo.webp',
  'bruno:desconfiado': 'assets/portraits/bruno_desconfiado.webp',
  'molly:curiosa': 'assets/portraits/molly_curiosa.webp',
  'molly:ronronando': 'assets/portraits/molly_ronronando.webp',
  'soren:solene': 'assets/portraits/soren_solene.webp',
  'soren:feliz': 'assets/portraits/soren_feliz.webp',
  'soren:sem_elmo': 'assets/portraits/soren_sem_elmo.webp',
  'ezylryb:sabio': 'assets/portraits/ezylryb_sabio.webp',
  'gylfie:estrelas': 'assets/portraits/gylfie_estrelas.webp',
  'twilight_coruja:bardo': 'assets/portraits/twilight_bardo.webp',
  'rowlet:fofo': 'assets/portraits/rowlet_fofo.webp',
  'pikachu:faisca': 'assets/portraits/pikachu_faisca.webp',
  'eevee:fofo': 'assets/portraits/eevee_fofo.webp',
  'bella:ironica': 'assets/portraits/bella_ironica.webp',
  'edward:treaty': 'assets/portraits/edward_treaty.webp',
  'jacob:fogueira': 'assets/portraits/jacob_fogueira.webp',
  'jacob:lobo': 'assets/portraits/jacob_lobo.webp',
  'alice:visao': 'assets/portraits/alice_visao.webp',
  'charlie:pai': 'assets/portraits/charlie_pai.webp',
  'alvaro_astra:poa': 'assets/portraits/alvaro_astra.webp',
  'isabela_astra:poa': 'assets/portraits/isabela_astra.webp',
  'caetano_astra:poa': 'assets/portraits/caetano_astra.webp',
  'milena_qeva:qeva': 'assets/portraits/milena_qeva.webp',
  'conrad_qeva:qeva': 'assets/portraits/conrad_qeva.webp',
  'vitor_qeva:qeva': 'assets/portraits/vitor_qeva.webp',
  'warpaint_emily:emily': 'assets/portraits/warpaint_emily.webp',
  'warpaint_jenny:jenny': 'assets/portraits/warpaint_jennylee.webp',
  'warpaint_theresa:theresa': 'assets/portraits/warpaint_theresa.webp',
  'warpaint_stella:stella': 'assets/portraits/warpaint_stella.webp',
  'gandalf:sabio': 'assets/portraits/gandalf_sabio.webp',
  'gandalf:fogos': 'assets/portraits/gandalf_fogos.webp',
  'frodo:bolseiro': 'assets/portraits/frodo_bolseiro.webp',
  'sam:leal': 'assets/portraits/sam_leal.webp',
  'aragorn:passolargo': 'assets/portraits/aragorn_passolargo.webp',
  'legolas:elfo': 'assets/portraits/legolas_elfo.webp',
  'gimli:anao': 'assets/portraits/gimli_anao.webp',
  'julieta:afiada': 'assets/portraits/julieta_afiada.webp',
  'romeu:teatral': 'assets/portraits/romeu_teatral.webp',
  'mercuccio:sagaz': 'assets/portraits/mercuccio_sagaz.webp',
  'lagartixa:diretora': 'assets/portraits/lagartixa_diretora.webp',
};

interface TextSegment {
  text: string;
  cls: string;
}

function parseSegments(raw: string): TextSegment[] {
  const normalized = raw
    .replace(/(^|\s)\*\(([^*]+)\)\*/g, '$1<aside>($2)</aside>')
    .replace(/(^|\s)\*([^*\s][^*]*?)\*/g, '$1<aside>($2)</aside>');
  const re = /<(shake|wave|calm|gold|cyan|aside)>(.*?)<\/\1>/g;
  const out: TextSegment[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(normalized)) !== null) {
    if (match.index > last) {
      out.push({ text: normalized.slice(last, match.index), cls: '' });
    }
    out.push({ text: match[2], cls: `fx-${match[1]}` });
    last = re.lastIndex;
  }
  if (last < normalized.length) {
    out.push({ text: normalized.slice(last), cls: '' });
  }
  return out;
}

export class DialogueBox {
  private overlay = document.getElementById('dialogue-overlay')!;
  private portraitEl = document.getElementById('dlg-portrait') as HTMLImageElement;
  private speakerEl = document.getElementById('dlg-speaker')!;
  private textEl = document.getElementById('dlg-text')!;
  private choicesEl = document.getElementById('dlg-choices')!;
  private cutsceneSpeakerEl = document.getElementById('cutscene-speaker');
  private cutsceneCaptionEl = document.getElementById('cutscene-caption');

  private segments: TextSegment[] = [];
  private totalVisibleChars = 0;
  private revealedChars = 0;
  private timer: number | null = null;
  private currentVoice = 'narrador';
  private onAdvanceCallback: (() => void) | null = null;

  constructor() {
    this.overlay.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('.choice-btn')) return;
      this.handleTap();
    });
  }

  public isOpen(): boolean {
    return !this.overlay.classList.contains('hidden');
  }

  public showLine(line: StoryLine, onAdvance: () => void): void {
    this.onAdvanceCallback = onAdvance;
    this.choicesEl.innerHTML = '';
    this.overlay.classList.remove('hidden');

    const speakerName = SPEAKER_NAMES[line.speaker] || line.speaker;
    this.speakerEl.textContent = speakerName;
    if (this.cutsceneSpeakerEl) this.cutsceneSpeakerEl.textContent = speakerName;
    this.currentVoice = line.voice || line.speaker;

    const pKey = `${line.speaker}:${line.expr}`;
    const portraitSrc = PORTRAIT_MAP[pKey];
    this.portraitEl.classList.remove('jolt', 'bounce');
    if (portraitSrc) {
      this.portraitEl.src = portraitSrc;
      this.portraitEl.classList.remove('hidden');
      if (line.fx === 'portrait_jolt') this.portraitEl.classList.add('jolt');
      if (line.fx === 'portrait_bounce' || line.expr === 'rindo') this.portraitEl.classList.add('bounce');
    } else {
      this.portraitEl.classList.add('hidden');
    }

    const displayText = line.speaker === 'narrador' && !line.text.startsWith('*') ? `* ${line.text}` : line.text;
    this.segments = parseSegments(displayText);
    this.totalVisibleChars = this.segments.reduce((acc, s) => acc + s.text.length, 0);
    this.revealedChars = 0;

    if (this.timer) window.clearInterval(this.timer);
    this.renderPartial();

    this.timer = window.setInterval(() => {
      if (this.revealedChars >= this.totalVisibleChars) {
        if (this.timer) window.clearInterval(this.timer);
        this.timer = null;
        return;
      }
      this.revealedChars++;
      if (this.revealedChars % 2 === 1) {
        playVoiceBlip(this.currentVoice);
      }
      this.renderPartial();
    }, 22);
  }

  public showChoices(choices: StoryChoice[], onPick: (idx: number) => void): void {
    this.choicesEl.innerHTML = '';
    for (const c of choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = `♥ ${c.text}`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onPick(c.index);
      });
      this.choicesEl.appendChild(btn);
    }
  }

  public handleTap(): void {
    if (!this.isOpen()) return;
    if (this.revealedChars < this.totalVisibleChars) {
      this.revealedChars = this.totalVisibleChars;
      if (this.timer) {
        window.clearInterval(this.timer);
        this.timer = null;
      }
      this.renderPartial();
      return;
    }
    if (this.choicesEl.children.length === 0 && this.onAdvanceCallback) {
      const cb = this.onAdvanceCallback;
      this.onAdvanceCallback = null;
      cb();
    }
  }

  public hide(): void {
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.overlay.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    if (this.cutsceneSpeakerEl) this.cutsceneSpeakerEl.textContent = '';
    if (this.cutsceneCaptionEl) this.cutsceneCaptionEl.textContent = '';
  }

  private renderPartial(): void {
    const renderInto = (target: HTMLElement) => {
      let remaining = this.revealedChars;
      target.innerHTML = '';
      for (const seg of this.segments) {
        if (remaining <= 0) break;
        const slice = seg.text.slice(0, remaining);
        remaining -= slice.length;
        if (seg.cls) {
          const span = document.createElement('span');
          span.className = seg.cls;
          span.textContent = slice;
          target.appendChild(span);
        } else {
          target.appendChild(document.createTextNode(slice));
        }
      }
    };
    renderInto(this.textEl);
    if (this.cutsceneCaptionEl) renderInto(this.cutsceneCaptionEl);
  }
}
