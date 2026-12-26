export class BiopedexModal {
  private dialog = document.getElementById('biopedex-dialog') as HTMLDialogElement;
  private content = document.getElementById('biopedex-content')!;

  constructor() {
    document.getElementById('btn-close-biopedex')?.addEventListener('click', () => {
      this.dialog.close();
    });
  }

  public open(state: {
    bioprocessSolve: boolean;
    giftsOpened: number;
    brunoScares: number;
    mollyPets: number;
    festaLiberada: boolean;
  }): void {
    this.content.innerHTML = `
      <p><strong>Portadora:</strong> Nathália (12 de Janeiro)</p>
      <p><strong>Mochila de Bioprocessos:</strong></p>
      <ul>
        <li><strong>Micropipeta P200 + AHL:</strong> Autoindutor para <em>quorum sensing</em> (LuxI/LuxR).</li>
        <li><strong>Meio Marinho 20 g/L NaCl:</strong> Cultivo ótimo de <em>Aliivibrio fischeri</em> (450–490 nm).</li>
        <li><strong>Noctiluca scintillans:</strong> Registro de brilho superficial na restinga.</li>
      </ul>
      <p><strong>Biopédex / Ornitódex (Reg. 12/01):</strong></p>
      <ul>
        <li><strong>#047 Soren (Tyto alba):</strong> Guardião de Ga'Hoole — adora carinho sob o elmo.</li>
        <li><strong>#012 Rowlet & Turma:</strong> Coruja-folha dorminhoca + Pikachu + Eevee.</li>
        <li><strong>#1201 Molly:</strong> Gata preta de olhos amarelos — dona oficial do píer.</li>
      </ul>
      <p><strong>Diário da Festa:</strong></p>
      <ul>
        <li>Maré Bioluminescente: ${state.bioprocessSolve ? 'Acesa via Quórum!' : 'Em exploração'}</li>
        <li>Presentes Desembrulhados: ${state.giftsOpened}/6</li>
        <li>Sustos no Bruno: ${state.brunoScares} | Cafunés na Molly: ${state.mollyPets}</li>
      </ul>
    `;
    this.dialog.showModal();
  }
}
