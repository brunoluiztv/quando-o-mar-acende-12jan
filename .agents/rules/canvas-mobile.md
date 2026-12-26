---
trigger: glob
globs: "src/**"
description: Regras de renderização pixel-perfect, controles touch sem oclusão e desbloqueio de áudio no iOS Safari.
---

# Regras Mobile & Canvas 2D

- Mantenha `ctx.imageSmoothingEnabled = false` em todo redraw do Canvas `240×426`.
- Confine `touch-action: none` exclusivamente ao contêiner `#game-stage` — nunca no `body` ou `html`, para não quebrar o `@panzoom/panzoom` nem a rolagem do modal Modo Sol.
- Na caixa de batalha, use trackpad relativo por delta abaixo da arena para o polegar nunca cobrir a ALMA.
- No primeiro toque ("Toque para Iniciar"), execute `if ('audioSession' in navigator) { (navigator as any).audioSession.type = 'playback'; }` e `audioContext.resume()` para tocar mesmo com a chave física de silencioso do iPhone ativada.
