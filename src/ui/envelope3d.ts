import Panzoom, { PanzoomObject } from '@panzoom/panzoom';
import cartaData from '../generated/carta.json';
import { audioManager } from '../audio/audioManager';

const MOLLY_PAW_SVG = `
<svg viewBox="0 0 24 24" aria-hidden="true">
  <ellipse cx="12" cy="15.5" rx="5.2" ry="4" fill="#fee761"/>
  <circle cx="6.2" cy="9.5" r="2.1" fill="#2ce8f5"/>
  <circle cx="10.2" cy="7.2" r="2.1" fill="#2ce8f5"/>
  <circle cx="14.2" cy="7.2" r="2.1" fill="#2ce8f5"/>
  <circle cx="17.8" cy="9.8" r="2.1" fill="#2ce8f5"/>
</svg>
`;

function buildSignatureSvg(strokeColor: string, label: string): string {
  return `
<svg class="handwritten-signature-svg" viewBox="0 0 126 54" role="img" aria-label="${label}">
  <title>${label}</title>
  <g fill="none" stroke="${strokeColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M16 42 C20 28 24 16 28 11 C31 8 38 9 36 16 C34 22 24 24 21 25 C31 24 41 28 38 37 C35 43 22 44 14 40"/>
    <path d="M44 37 C46 31 49 27 52 29 C54 31 52 38 56 37 C59 36 61 29 63 29 C65 29 64 38 68 37 C72 36 73 29 76 30 C79 31 78 38 82 37 C85 36 87 30 90 31 C93 32 92 38 96 36 C100 34 103 29 107 31 C110 33 108 39 103 39 C99 39 99 32 104 30"/>
    <path d="M16 47 C48 44 86 43 114 46" stroke-width="1.35" opacity="0.82"/>
  </g>
</svg>
`;
}

export class Envelope3DView {
  private overlay = document.getElementById('envelope-overlay')!;
  private envelopeEl = document.getElementById('envelope-3d')!;
  private sealBtn = document.getElementById('wax-seal-btn')!;
  private cardViewport = document.getElementById('card-viewport')!;
  private panzoomEl = document.getElementById('panzoom-container')!;
  private card3d = document.getElementById('card-3d')!;
  private toolbar = document.getElementById('card-toolbar')!;
  private sunDialog = document.getElementById('sun-mode-dialog') as HTMLDialogElement;
  private sunContent = document.getElementById('sun-mode-content')!;

  private pz: PanzoomObject | null = null;
  private onCloseCallback: (() => void) | null = null;

  constructor() {
    this.populateCardContent();

    this.sealBtn.addEventListener('click', () => {
      audioManager.playSfx('wax_crack');
      this.sealBtn.classList.add('cracked');
      this.envelopeEl.classList.add('opened');
      setTimeout(() => {
        this.envelopeEl.classList.add('hidden');
        this.cardViewport.classList.remove('hidden');
        this.toolbar.classList.remove('hidden');
        if (!this.pz) {
          this.pz = Panzoom(this.panzoomEl, {
            maxScale: 4,
            minScale: 0.85,
            origin: '50% 50%',
            touchAction: 'pan-y',
            panOnlyWhenZoomed: true,
            handleStartEvent: (e: Event) => {
              const target = e.target as HTMLElement | null;
              const inBackScroll = target?.closest?.('.card-back .belle-border');
              if (inBackScroll && (this.pz?.getScale() ?? 1) <= 1.05) {
                return;
              }
              e.preventDefault();
              e.stopPropagation();
            },
          });
        }
        this.pz.reset({ animate: false });
      }, 650);
    });

    document.getElementById('btn-flip-card')?.addEventListener('click', () => {
      audioManager.playSfx('menu');
      this.card3d.classList.toggle('flipped');
      const backBorder = this.card3d.querySelector('.card-back .belle-border');
      if (backBorder) backBorder.scrollTop = 0;
    });

    document.getElementById('btn-reset-zoom')?.addEventListener('click', () => {
      this.pz?.reset();
    });

    document.getElementById('btn-sun-mode')?.addEventListener('click', () => {
      this.sunDialog.showModal();
    });

    document.getElementById('btn-close-sun')?.addEventListener('click', () => {
      this.sunDialog.close();
    });

    document.getElementById('btn-enter-party')?.addEventListener('click', () => {
      audioManager.playSfx('quorum_chime');
      this.hide();
      this.onCloseCallback?.();
    });
  }

  private populateCardContent(): void {
    const signature = cartaData.back.signature || 'Bruno';

    document.getElementById('card-crest')!.textContent = cartaData.front.crest;
    document.getElementById('card-title')!.textContent = cartaData.front.title;
    document.getElementById('card-subtitle')!.textContent = cartaData.front.subtitle;
    document.getElementById('card-badge')!.textContent = cartaData.front.badge;

    document.getElementById('letter-salutation')!.textContent = cartaData.back.salutation;
    const paraWrap = document.getElementById('letter-paragraphs')!;
    paraWrap.innerHTML = '';
    for (const p of cartaData.back.paragraphs) {
      const el = document.createElement('p');
      if (p.startsWith('(') && p.endsWith(')')) {
        el.className = 'letter-aside';
      }
      el.textContent = p;
      paraWrap.appendChild(el);
    }
    document.getElementById('letter-closing')!.textContent = cartaData.back.closing;
    document.getElementById('letter-signature')!.innerHTML = buildSignatureSvg('#2ce8f5', signature);
    document.getElementById('letter-ps')!.textContent = cartaData.back.ps;

    const pawStamp = document.getElementById('molly-paw-stamp');
    if (pawStamp) {
      pawStamp.innerHTML = MOLLY_PAW_SVG;
    }

    // Mirror exact content into Modo Sol AAA (#000000 on #FFFFFF = 21:1)
    this.sunContent.innerHTML = `
      <p><strong>${cartaData.front.title}</strong> — <em>${cartaData.front.subtitle}</em></p>
      <hr />
      <p><strong>${cartaData.back.salutation}</strong></p>
      ${cartaData.back.paragraphs
        .map((p) => (p.startsWith('(') && p.endsWith(')') ? `<p><em>${p}</em></p>` : `<p>${p}</p>`))
        .join('')}
      <p><em>${cartaData.back.closing}</em><br />${buildSignatureSvg('#000000', signature)}</p>
      <p><small>${cartaData.back.ps} 🐾</small></p>
    `;
  }

  public show(onClose: () => void): void {
    this.onCloseCallback = onClose;
    this.sealBtn.classList.remove('cracked');
    this.envelopeEl.classList.remove('opened', 'hidden');
    this.cardViewport.classList.add('hidden');
    this.toolbar.classList.add('hidden');
    this.card3d.classList.remove('flipped');
    const backBorder = this.card3d.querySelector('.card-back .belle-border');
    if (backBorder) backBorder.scrollTop = 0;
    this.pz?.reset();

    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    this.overlay.classList.add('active');
  }

  public hide(): void {
    this.overlay.classList.remove('active');
    document.getElementById('game-stage')?.classList.add('active');
  }
}
