import Panzoom, { PanzoomObject } from '@panzoom/panzoom';
import cartaData from '../generated/carta.json';
import { audioManager } from '../audio/audioManager';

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
            minScale: 0.8,
            origin: '50% 50%',
          });
        }
        this.pz.reset({ animate: false });
      }, 650);
    });

    document.getElementById('btn-flip-card')?.addEventListener('click', () => {
      audioManager.playSfx('menu');
      this.card3d.classList.toggle('flipped');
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
    document.getElementById('card-crest')!.textContent = cartaData.front.crest;
    document.getElementById('card-title')!.textContent = cartaData.front.title;
    document.getElementById('card-subtitle')!.textContent = cartaData.front.subtitle;
    document.getElementById('card-badge')!.textContent = cartaData.front.badge;

    document.getElementById('letter-salutation')!.textContent = cartaData.back.salutation;
    const paraWrap = document.getElementById('letter-paragraphs')!;
    paraWrap.innerHTML = '';
    for (const p of cartaData.back.paragraphs) {
      const el = document.createElement('p');
      el.textContent = p;
      paraWrap.appendChild(el);
    }
    document.getElementById('letter-closing')!.textContent = cartaData.back.closing;
    document.getElementById('letter-signature')!.textContent = cartaData.back.signature;
    document.getElementById('letter-ps')!.textContent = cartaData.back.ps;

    // Mirror exact content into Modo Sol AAA (#000000 on #FFFFFF = 21:1)
    this.sunContent.innerHTML = `
      <p><strong>${cartaData.front.title}</strong> — <em>${cartaData.front.subtitle}</em></p>
      <hr />
      <p><strong>${cartaData.back.salutation}</strong></p>
      ${cartaData.back.paragraphs.map((p) => `<p>${p}</p>`).join('')}
      <p><em>${cartaData.back.closing}</em><br /><strong>${cartaData.back.signature}</strong></p>
      <p><small>${cartaData.back.ps}</small></p>
    `;
  }

  public show(onClose: () => void): void {
    this.onCloseCallback = onClose;
    this.sealBtn.classList.remove('cracked');
    this.envelopeEl.classList.remove('opened', 'hidden');
    this.cardViewport.classList.add('hidden');
    this.toolbar.classList.add('hidden');
    this.card3d.classList.remove('flipped');
    this.pz?.reset();

    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    this.overlay.classList.add('active');
  }

  public hide(): void {
    this.overlay.classList.remove('active');
    document.getElementById('game-stage')?.classList.add('active');
  }
}
