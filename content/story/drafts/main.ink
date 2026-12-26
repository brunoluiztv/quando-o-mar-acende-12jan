VAR tried_fight = 0
VAR bioprocess_solve = false
VAR balcony_style = ""
VAR twilight_stance = ""
VAR music_vibe = ""
VAR score_bio = 0
VAR score_son = 0
VAR score_caos = 0

VAR seen_genocide_fakeout = false
VAR seen_exile_fakeout = false
VAR seen_twilight_fakeout = false

VAR soren_following = false
VAR festa_liberada = false
VAR bruno_scare_count = 0
VAR molly_pets = 0
VAR wave_attempts = 0
VAR sparkle_checks = 0
VAR gifts_opened = 0

-> prologo_12jan

=== prologo_12jan ===
#zone:zona1 #bgm:praia_12jan #speaker:narrador #expr:none
12 de Janeiro. A areia ainda está morna do fim de tarde e o vento traz cheiro de sal. #pause:250
#speaker:nathalia #expr:ironica #voice:nathalia
Ok... eu vim pra praia descansar e já deixaram uma mochila de laboratório na minha canga.
#speaker:nathalia #expr:ironica #voice:nathalia
E pegadas de coruja gigante na areia. Certo, zero dias de paz, mas eu confesso que fiquei curiosa.
-> z1_livre

=== z1_livre ===
#bgm:praia_12jan #speaker:narrador #expr:none
Você caminha pela Praia Ensolarada de 12 de Janeiro.
+ [Examinar o Save Point (12/01)] -> z1_save_point
+ [Abrir a Mochila de Bioprocessos] -> z1_mochila_bioprocessos
+ [Seguir as pegadas até a Coruja de Elmo] -> z1_encontro_soren
+ [Checar a restinga (algo se mexeu!)] -> z1_restinga_pokemon
+ [Andar contra as ondas do mar] -> z1_tentar_fugir_mar
+ [Caminhar livremente pelo mapa] -> END

=== z1_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>SAVE POINT — 12 DE JANEIRO</gold>.
O som das ondas lembra que hoje é seu dia — e que ninguém aqui vai deixar você passar batido.
HP restaurado.
-> z1_livre

=== z1_mochila_bioprocessos ===
#sfx:pipette_click #speaker:nathalia #expr:cientista #voice:nathalia
Olha só: <cyan>Micropipeta P200</cyan>, <cyan>Meio Marinho 20 g/L NaCl</cyan> e autoindutor <cyan>AHL</cyan>.
#speaker:nathalia #expr:ironica #voice:nathalia
Alguém realmente empacotou uma cultura de <cyan>Aliivibrio fischeri</cyan> pra trazer pra praia.
-> z1_livre

=== z1_restinga_pokemon ===
#sfx:pokemon_flash #fx:flash #speaker:narrador #expr:none
Um vulto redondinho de gravata-borboleta de folha salta da restinga!
<gold>BIOPÉDEX #012 (Reg. 12/01)</gold>: Um <gold>Rowlet</gold> cochila no galho entre um Eevee e um Pikachu!
#speaker:nathalia #expr:derretida #voice:nathalia
<wave>Para tudo! Olha essa gravatinha de folha! Eu posso levar o Rowlet na mochila?</wave>
#speaker:rowlet #expr:fofo #voice:rowlet
Rooow! (O Pikachu solta uma faísca educada de "feliz aniversário" e volta a dormir.)
-> z1_livre

=== z1_tentar_fugir_mar ===
~ wave_attempts += 1
{ wave_attempts < 3:
    #sfx:menu #speaker:narrador #expr:none
    A água molha seus tornozelos. Tem gente esperando logo ali na trilha!
    -> z1_livre
- else:
    { not seen_exile_fakeout:
        ~ seen_exile_fakeout = true
        #sfx:doom_chord #fx:exile_fakeout #speaker:narrador #expr:none
        <shake>EI!</shake> Você tentou fugir nadando no próprio aniversário!
        <gold>FINAL SECRETO #2: EXÍLIO MARÍTIMO</gold>.
        #speaker:soren #expr:solene #voice:soren
        Nem o Pikachu deixa fugir de parabéns hoje, Nathália!
        #sfx:tape_rewind #speaker:narrador #expr:none
        A maré devolve seus chinelos na areia seca.
        -> z1_livre
    - else:
        #speaker:soren #expr:feliz #voice:soren
        As ondas seguem dizendo: volta pra festa, mocinha!
        -> z1_livre
    }
}

=== z1_encontro_soren ===
#sfx:quorum_chime #speaker:soren #expr:solene #voice:soren
Halt, viajante! Minhas garras estão sobre o mal— quer dizer, feliz 12 de janeiro, Nathália!
#speaker:nathalia #expr:derretida #voice:nathalia
<wave>UM SOREN DE VERDADE?! Com o elmo de Ga'Hoole e tudo?! Posso fazer carinho?</wave>
#speaker:soren #expr:sem_elmo #voice:soren
S-só um pouquinho no topo da cabeça... Ei! Eu vim pra ser sua escolta, não pelúcia!
~ soren_following = true
#speaker:gylfie #expr:estrelas #voice:gylfie
Oi, Nathália! Já mapeei cada constelação desta noite. E o Digger cavou atalhos na areia!
-> z1_bando_gahoole

=== z1_bando_gahoole ===
#speaker:ezylryb #expr:sabio #voice:ezylryb
Achou que ia encontrar um herói de armadura brilhante? Vida real tem cicatriz e pena torta.
#speaker:ezylryb #expr:sabio #voice:ezylryb
Mas escute o velho Lyze: pare de pensar demais e voe <calm>confiando na sua moela</calm>.
+ [Seguir com Soren para a Costa de La Push] -> zona2_entrada

=== zona2_entrada ===
#zone:zona2 #bgm:la_push_78bpm_dm #speaker:narrador #expr:none
Vocês cruzam a placa gasta: <gold>TREATY LINE — LA PUSH</gold>. A neblina cobre os pinheiros.
#speaker:soren #expr:solene #voice:soren
Espera... por que o Twilight está bravo naquela árvore?
#speaker:nathalia #expr:ironica #voice:nathalia
Porque o pessoal de 2008 roubou o nome da coruja pra colocar em vampiro que brilha no sol.
-> z2_livre

=== z2_livre ===
#bgm:la_push_78bpm_dm #speaker:narrador #expr:none
A névoa de La Push envolve a praia. As ondas batem a exatos <cyan>78 BPM em Ré menor</cyan>.
+ [Ler a placa Treaty Line] -> z2_treaty_line
+ [Inspecionar o brilho suspeito entre os pinheiros] -> z2_brilho_neblina
+ [Conversar na fronteira com Bella, Edward, Jacob, Alice e Charlie] -> z2_turma_lapush
+ [Examinar a Garrafa de Klein de vidro marinho] -> z2_garrafa_klein
+ { twilight_stance != "" } [Aproximar-se da maré apagada com Soren e Ezylryb] -> encontro_soren_mare
+ [Caminhar livremente pelo mapa] -> END

=== z2_treaty_line ===
#speaker:edward #expr:treaty #voice:edward
Pela regra do tratado, eu e a Alice ficamos exatamente um passo atrás desta placa.
#speaker:alice #expr:visao #voice:alice
Mas o Jacob assinou um "salvo-conduto de aniversário" válido só hoje até meia-noite!
-> z2_livre

=== z2_brilho_neblina ===
~ sparkle_checks += 1
{ sparkle_checks < 3:
    #sfx:menu #speaker:narrador #expr:none
    Um brilho suspeito pisca entre os pinheiros úmidos... parece purpurina de 2008.
    -> z2_livre
- else:
    { not seen_twilight_fakeout:
        ~ seen_twilight_fakeout = true
        #sfx:doom_chord #fx:twilight_tint #speaker:narrador #expr:none
        <cyan>FINAL SECRETO #3: SESSÃO DA TARDE ETERNA</cyan>!
        Um filtro azul-esverdeado dramático de 2008 toma conta da tela!
        #speaker:bella #expr:ironica #voice:bella
        Se alguém disser "La Push, baby" mais uma vez, eu juro que entro naquele mar.
        #sfx:tape_rewind #fx:clear_tint #speaker:narrador #expr:none
        O filtro de 2008 desliga com um estalo.
        -> z2_livre
    - else:
        #speaker:narrador #expr:none
        A neblina já entendeu a piada de 2008.
        -> z2_livre
    }
}

=== z2_turma_lapush ===
#speaker:jacob #expr:fogueira #voice:jacob
Fogueira acesa, Nathália! E relaxa, não vou repetir a frase do Eric Yorkie... muito.
#speaker:charlie #expr:pai #voice:charlie
Trouxe casaco pra esse vento, filha? Tenho chocolate quente na térmica se precisar.
#speaker:alice #expr:visao #voice:alice
Vi um monte de presentes no píer... ops! Bruno me mataria se eu desse spoiler!
Qual é a sua relação com esse universo?
+ [Abraçar a nostalgia: "Eu reveria todos os filmes rindo e feliz!"]
    ~ twilight_stance = "nostalgic"
    #speaker:nathalia #expr:emocionada #voice:nathalia
    Pode falar o que quiser, mas essa neblina com trilha indie tem conforto de casa.
    -> z2_livre
+ [Zoar com carinho: "Essa neblina pede filtro verde de 2008 e pipoca!"]
    ~ twilight_stance = "roast"
    #speaker:nathalia #expr:ironica #voice:nathalia
    Eu adoro esse caos adolescente! Só faltou a câmera tremendo na chuva.
    -> z2_livre

=== z2_garrafa_klein ===
#sfx:quorum_chime #speaker:nathalia #expr:cientista #voice:nathalia
Uma <cyan>Garrafa de Klein</cyan> de vidro marinho... lado de dentro e lado de fora sem fronteira.
#speaker:soren #expr:sem_elmo #voice:soren
Que nem memória boa quando a maré envolve tudo e a gente não quer se desprender.
-> z2_livre

=== encontro_soren_mare ===
#battle:soren #sfx:pokemon_flash #fx:flash #bgm:la_push_78bpm_dm #speaker:narrador #expr:none
A maré está completamente escura. As colônias de <cyan>Aliivibrio fischeri</cyan> dormem na água salina.
#speaker:ezylryb #expr:sabio #voice:ezylryb
Soren, mostre a ela o que acontece quando uma célula acha que precisa brilhar sozinha.
-> menu_batalha_mare

=== menu_batalha_mare ===
+ [ITEM: Micropipeta P200 + AHL] -> rota_bioprocessos
+ [ACT: Ajeitar o elmo do Soren e elogiar o bando] -> rota_intuitiva_act
+ [FIGHT: Tentar cutucar o elmo do Soren] -> rota_fight_curiosa

=== rota_bioprocessos ===
~ bioprocess_solve = true
#sfx:pipette_click #fx:cyan_ripple #speaker:narrador #expr:none
Você pipeta <cyan>200 µL de AHL</cyan> no Meio Marinho 20 g/L!
#pause:250
O operon <cyan>luxCDABEG</cyan> dispara e a praia inteira acende em azul <cyan>450–490 nm</cyan>!
#speaker:nathalia #expr:cientista #voice:nathalia
Aaaaah! Olha a bioluminescência subindo na crista da onda! Que coisa mais linda!
#speaker:ezylryb #expr:sabio #voice:ezylryb
<calm>Viu? Uma bactéria no escuro não tem defeito nenhum. Ela só precisava de companhia.</calm>
-> zona3_entrada

=== rota_intuitiva_act ===
#speaker:soren #expr:sem_elmo #voice:soren
Ei, acabei de polir esse elmo! ...Mas obrigado pelo carinho nas penas.
#speaker:narrador #expr:none
Um clarão de <cyan>Noctiluca scintillans</cyan> ilumina a espuma! <gold>MERCY</gold> liberado!
-> zona3_entrada

=== rota_fight_curiosa ===
~ tried_fight += 1
{ tried_fight == 1:
    #sfx:metal_clink #speaker:soren #expr:solene #voice:soren
    ...Sério mesmo? Você clicou em FIGHT no próprio aniversário?
    -> menu_batalha_mare
- else:
    { not seen_genocide_fakeout:
        ~ seen_genocide_fakeout = true
        #sfx:doom_chord #fx:genocide_fakeout #speaker:soren #expr:solene #voice:soren
        Duas vezes?! Certo! <gold>FINAL SECRETO #1: ROTA GENOCIDA DE ANIVERSÁRIO</gold>!
        #sfx:tape_rewind #speaker:soren #expr:feliz #voice:soren
        Brincadeira! Rebobinei a fita. Agora o botão FIGHT virou <gold>SÓ OLHANDO</gold>!
        -> menu_batalha_mare
    - else:
        #speaker:soren #expr:solene #voice:soren
        Já passei fita crepe no botão FIGHT, Nathália!
        -> menu_batalha_mare
    }
}

=== zona3_entrada ===
#zone:zona3 #bgm:belle_epoque_warpaint #fx:cutscene_belle_epoque #speaker:narrador #expr:none
Degraus de pedra medieval levam a um pavilhão <gold>Belle Époque</gold> de ferro forjado e lampiões âmbar.
-> z3_livre

=== z3_livre ===
#bgm:belle_epoque_warpaint #speaker:narrador #expr:none
No palco ao lado, amplificadores esquentam enquanto vozes teatrais ecoam na sacada.
+ [Olhar a mureta da Lagartixa Cineasta & Pôster do Bar Glória] -> z3_lagartixa_gloria
+ [Ir ao Palco: Astra Centauri & Warpaint] -> z3_palco_bandas
+ { music_vibe != "" } [Subir para a Sacada de Romeu & Julieta] -> encontro_sacada
+ [Caminhar livremente pelo mapa] -> END

=== z3_lagartixa_gloria ===
#sfx:menu #speaker:narrador #expr:none
Na mureta, uma lagartixa segura uma claquete: <gold>"Lagartixa Filmes"</gold>.
Ao lado, o pôster da Cidade Baixa marca: <cyan>"Bar Glória — Garrafa de Klein (78 BPM, Dm)"</cyan>.
#speaker:nathalia #expr:ironica #voice:nathalia
Até uma lagartixa virou diretora de fotografia aqui. Eu amei.
-> z3_livre

=== z3_palco_bandas ===
#speaker:astra #expr:poa #voice:astra
Astra Centauri: "E aí, Nathália! Trouxemos <cyan>Garrafa de Klein</cyan> direto de Porto Alegre pra hoje!"
#speaker:warpaint_emily #expr:emily #voice:warpaint_emily
Emily: "Pluguei a Jaguar 66 no delay pra combinar com a sua noite na praia."
#speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
Jenny Lee: "<wave>Esse baixo de Common Blue e Undertow é todo seu.</wave>"
Qual trilha você pede pro píer?
+ [Pedir Astra Centauri ("Garrafa de Klein" & "Pelas Minhas Mãos")]
    ~ music_vibe = "astra"
    #speaker:astra #expr:poa #voice:astra
    Fechado! O que foi não volta, mas hoje a gente faz o tempo brilhar pelas nossas mãos!
    -> z3_livre
+ [Pedir Warpaint ("Undertow" & "Common Blue")]
    ~ music_vibe = "warpaint"
    #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    <wave>Luz baixa, guitarras etéreas e mar calmo pro seu aniversário.</wave>
    -> z3_livre
+ [Pedir as duas bandas juntas!]
    ~ music_vibe = "both"
    #speaker:astra #expr:poa #voice:astra
    Cidade Baixa e Los Angeles no mesmo palco! Vai ser histórico!
    -> z3_livre

=== encontro_sacada ===
#battle:balcony #sfx:pokemon_flash #speaker:romeu #expr:teatral #voice:romeu
Juro pela sagrada lua que prateia estas copas—
#speaker:julieta #expr:afiada #voice:julieta
<shake>Não jures pela lua, a lua inconstante!</shake> E hoje é aniversário da Nathália, sem drama!
#speaker:mercuccio #expr:sagaz #voice:mercuccio
Rainha Mab disse que a Ama já trouxe doces. Só falta decidirmos como descer dessa sacada!
Como você resolve a cena?
+ [ACT: Sugerir reescrever o último ato sem tragédia (Poético)]
    ~ balcony_style = "poetic"
    #speaker:julieta #expr:afiada #voice:julieta
    <calm>"Ninguém aqui veio para tragédia — hoje celebramos a sorte de dividir o mesmo tempo."</calm>
    -> z3_pos_sacada
+ [ACT: Apontar a escada de 3 degraus logo ao lado (Pragmático)]
    ~ balcony_style = "pragmatic"
    #speaker:mercuccio #expr:sagaz #voice:mercuccio
    Havia uma escada o tempo inteiro, Romeu! Que papelão!
    -> z3_pos_sacada
+ [ACT: Aplaudir de pé e jogar confete na plateia (Caótico)]
    ~ balcony_style = "chaotic"
    #speaker:julieta #expr:afiada #voice:julieta
    <shake>Melhor final alternativo da história do teatro!</shake>
    -> z3_pos_sacada

=== z3_pos_sacada ===
#speaker:soren #expr:feliz #voice:soren
Olha o píer lá embaixo... tem alguém de moletom vermelho com uma gatinha preta em cima dos presentes!
+ [Entrar no Píer Estrelado de 12 de Janeiro] -> zona4_entrada

=== zona4_entrada ===
#zone:zona4 #bgm:pier_quorum #fx:cutscene_pier_12jan #speaker:narrador #expr:none
Lanternas douradas iluminam o píer sobre o mar aceso em <cyan>azul bioluminescente</cyan>.
Caixas de presentes embaladas cobrem a madeira ao som das guitarras.
#speaker:bruno #expr:emocionado #voice:bruno
Nathália! Você chegou! Estava todo mundo segurando o fôlego esperando você cruzar a porta!
#speaker:molly #expr:curiosa #voice:molly
<wave>Miau~!</wave>
#speaker:nathalia #expr:derretida #voice:nathalia
<wave>MOLLY!! Olha esses olhos amarelos enormes em cima da caixa de presente! E o moletom de gato!</wave>
#speaker:bruno #expr:sorrindo #voice:bruno
Você contou que não fazia festa desde criança... então juntamos todo mundo e seus <cyan>futuros amigos</cyan> também!
#speaker:bruno #expr:emocionado #voice:bruno
<calm>Gente de laboratório, de show e da vida que ainda vai ter a sorte de cruzar com você.</calm>
-> z4_discurso_final

=== z4_discurso_final ===
~ score_bio = 0
~ score_son = 0
~ score_caos = 0
{ tried_fight == 0:
    ~ score_bio += 1
}
{ bioprocess_solve:
    ~ score_bio += 4
}
{ balcony_style == "pragmatic":
    ~ score_bio += 3
}
{ music_vibe == "astra" or music_vibe == "both":
    ~ score_bio += 1
}
{ balcony_style == "poetic":
    ~ score_son += 4
}
{ twilight_stance == "nostalgic":
    ~ score_son += 2
}
{ music_vibe == "warpaint" or music_vibe == "both":
    ~ score_son += 2
}
{ seen_twilight_fakeout and twilight_stance == "nostalgic":
    ~ score_son += 1
}
{ tried_fight == 1:
    ~ score_caos += 1
}
{ tried_fight >= 2:
    ~ score_caos += 3
}
{ balcony_style == "chaotic":
    ~ score_caos += 3
}
{ twilight_stance == "roast":
    ~ score_caos += 1
}
{ seen_exile_fakeout:
    ~ score_caos += 2
}
{ seen_twilight_fakeout and twilight_stance == "roast":
    ~ score_caos += 1
}
#speaker:soren #expr:sem_elmo #voice:soren
{ score_bio >= score_son and score_bio >= score_caos:
    Título da Noite: <gold>Guardiã da Costa & Mente Bioluminescente</gold>!
- else:
    { score_son >= score_caos:
        Título da Noite: <gold>Sonhadora da Belle Époque</gold>!
    - else:
        Título da Noite: <gold>Aniversariante do Caos Carismático</gold>!
    }
}
Antes dos presentes, o bolo está chamando!
-> encontro_bolo_chefe

=== encontro_bolo_chefe ===
#battle:cake #sfx:pokemon_flash #speaker:narrador #expr:none
<gold>BOLO-CHEFE "SOPRO DE VELAS"</gold> exala baunilha e carinho ameaçadoramente!
+ [ACT: Fazer o pedido de 12 de Janeiro e MERCY: Assoprar as Velas!] -> camara_descompressao

=== camara_descompressao ===
#sfx:candle_blow #bgm:mare_respiro #fx:decompression_tide #speaker:narrador #expr:none
As velas se apagam e os confetes descansam na madeira. Fica só o som calmo do mar.
#pause:400
#speaker:soren #expr:sem_elmo #voice:soren
<calm>Já que o tempo escorre pelas mãos, celebrar quem você é faz a noite inteira valer.</calm>
#speaker:bruno #expr:emocionado #voice:bruno
<calm>Feliz 12 de janeiro, Nathália. Eu e a Molly guardamos este cartão para você.</calm>
#speaker:molly #expr:ronronando #voice:molly
<wave>Prrrrr... miau.</wave>
~ festa_liberada = true
#screen:envelope_3d
-> festa_livre_hub

=== festa_livre_hub ===
#bgm:pier_quorum #speaker:narrador #expr:none
<gold>FESTA LIVRE NO PÍER</gold>: Caminhe, abra os presentes e brinque com todo mundo!
+ [Falar / Brincar com Bruno] -> festa_bruno
+ [Falar / Brincar com Molly] -> festa_molly
+ [Falar / Brincar com Soren & Bando] -> festa_soren_gahoole
+ [Falar / Brincar com Astra Centauri & Warpaint] -> festa_bandas
+ [Falar / Brincar com La Push & Romeu e Julieta] -> festa_universos
+ [Conversar com os Futuros Amigos] -> festa_futuros_amigos
+ [Reabrir o Cartão de 12 de Janeiro] -> reabrir_cartao
+ [Caminhar livremente pelo mapa e presentes] -> END

=== reabrir_cartao ===
#screen:envelope_3d
-> festa_livre_hub

=== festa_bruno ===
#speaker:bruno #expr:sorrindo #voice:bruno
E aí, gostou do moletom de gato e do All Stars vermelho combinando com a noite?
+ [Chegar de fininho e dar susto: "BU!"]
    ~ bruno_scare_count += 1
    { bruno_scare_count == 1:
        #sfx:doom_chord #fx:portrait_jolt #speaker:bruno #expr:susto_pulo #voice:bruno
        <shake>AI! CARAMBA, NATHÁLIA!</shake> Quase derrubei os óculos no mar!
        -> festa_bruno
    - else:
        { bruno_scare_count == 2:
            #sfx:metal_clink #speaker:bruno #expr:desconfiado #voice:bruno
            De novo?! Já estava de olho em você! Até a Molly riu!
            -> festa_bruno
        - else:
            #sfx:menu #speaker:bruno #expr:rindo #voice:bruno
            <shake>Haha, não cola mais!</shake> Agora eu te assusto de volta: <gold>FELIZ 12 DE JANEIRO!</gold>
            -> festa_bruno
        }
    }
+ [Fazer ataque de cosquinha!]
    #sfx:quorum_chime #fx:portrait_bounce #speaker:bruno #expr:rindo #voice:bruno
    <shake>PARA! HAHAHA! ISSO É COVARDIA EM PLENO PÍER!</shake>
    -> festa_bruno
+ [Conversar de coração]
    #speaker:bruno #expr:emocionado #voice:bruno
    <calm>Sério: ter você por perto deixa qualquer dia mais leve. Que venham muitos 12 de janeiro juntos.</calm>
    -> festa_bruno
+ [Reabrir o Cartão de 12 de Janeiro] -> reabrir_cartao
+ [Voltar para a festa] -> festa_livre_hub

=== festa_molly ===
#speaker:molly #expr:curiosa #voice:molly
<wave>Miau?</wave> (Molly cheira uma fita dourada com os olhos amarelos enormes.)
+ [Fazer cafuné no queixo da Molly]
    ~ molly_pets += 1
    #sfx:molly_purr #speaker:molly #expr:ronronando #voice:molly
    <wave>Prrrrrrrrrr...</wave> (Molly fecha os olhinhos e amassa pãozinho na caixa!)
    -> festa_molly
+ [Balançar a fita do presente]
    #sfx:menu #speaker:molly #expr:curiosa #voice:molly
    <shake>MRRROW!</shake> Molly dá um bote acrobático de dona da festa!
    -> festa_molly
+ [Apresentar Molly ao Soren e ao Rowlet]
    #speaker:soren #expr:solene #voice:soren
    Ela está... avaliando minhas penas com olhar felino. Rowlet, proteja-se!
    -> festa_molly
+ [Voltar para a festa] -> festa_livre_hub

=== festa_soren_gahoole ===
#speaker:soren #expr:feliz #voice:soren
E aí, Nathália! Quer coçar embaixo do elmo ou ver o Rowlet tentando imitar meu voo?
+ [Coçar as penas do Soren]
    #sfx:quorum_chime #speaker:soren #expr:sem_elmo #voice:soren
    <wave>Ooh...</wave> não espalha em Ga'Hoole que um Guardião derrete com carinho!
    -> festa_soren_gahoole
+ [Voltar para a festa] -> festa_livre_hub

=== festa_bandas ===
#speaker:astra #expr:poa #voice:astra
Astra Centauri & Warpaint: "Palco aberto, Nathália! Quer pisar no delay ou bater a claquete?"
+ [Pisar no pedal de delay da Emily]
    #sfx:quorum_chime #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    <wave>Wooooosh...</wave> O som da Jaguar 66 flutua sobre o mar aceso!
    -> festa_bandas
+ [Bater a claquete da Lagartixa Filmes]
    #sfx:pipette_click #speaker:astra #expr:poa #voice:astra
    "Cena 12, Tomada 01 — Aniversário da Nathália: APROVADO!"
    -> festa_bandas
+ [Voltar para a festa] -> festa_livre_hub

=== festa_universos ===
#speaker:charlie #expr:pai #voice:charlie
Charlie, Bella, Jacob, Romeu & Julieta estão rindo juntos na mesa de doces!
+ [Ligar filtro verde de 2008 na turma!]
    #sfx:menu #fx:twilight_tint #speaker:romeu #expr:teatral #voice:romeu
    "Julieta! Por que ficamos todos azulados?!" Bella: "Não começa!"
    -> festa_universos
+ [Pedir um brinde de amizade]
    #fx:clear_tint #speaker:julieta #expr:afiada #voice:julieta
    <calm>À vida, à ciência, à boa música e às amizades que iluminam qualquer noite!</calm>
    -> festa_universos
+ [Voltar para a festa] -> festa_livre_hub

=== festa_futuros_amigos ===
#speaker:narrador #expr:none
Você caminha até as lanternas na ponta do píer, onde seus <cyan>futuros amigos</cyan> sorriem.
"Mal posso esperar pra dividir bancada e café contigo na Biotech!"
"A gente ainda vai cantar Astra Centauri e Warpaint juntos até perder a voz!"
#speaker:bruno #expr:emocionado #voice:bruno
<calm>Viu só? Você nunca esteve sozinha — o mundo só estava chegando até você.</calm>
-> festa_livre_hub

=== festa_presente_1 ===
~ gifts_opened += 1
#sfx:quorum_chime #speaker:narrador #expr:none
<gold>PRESENTE #1 (Fita Ciano)</gold>: Um frasco eterno de <cyan>Aliivibrio fischeri</cyan> que brilha quando você sorri!
-> festa_livre_hub

=== festa_presente_2 ===
~ gifts_opened += 1
#sfx:quorum_chime #speaker:narrador #expr:none
<gold>PRESENTE #2 (Fita Dourada)</gold>: Réplica do elmo de <gold>Soren</gold> com um bilhete rabiscado do Ezylryb!
-> festa_livre_hub

=== festa_presente_3 ===
~ gifts_opened += 1
#sfx:quorum_chime #speaker:narrador #expr:none
<gold>PRESENTE #3 (Fita Prata)</gold>: Salvo-conduto vitalício de La Push + Pokébola de confete do Rowlet!
-> festa_livre_hub

=== festa_presente_4 ===
~ gifts_opened += 1
#sfx:quorum_chime #speaker:narrador #expr:none
<gold>PRESENTE #4 (Fita Vinho)</gold>: Vinil duplo: <cyan>Garrafa de Klein (78 BPM)</cyan> + <gold>Common Blue</gold>!
-> festa_livre_hub

=== festa_presente_5 ===
~ gifts_opened += 1
#sfx:quorum_chime #speaker:narrador #expr:none
<gold>PRESENTE #5 (Fita Vermelha)</gold>: Um exemplar de <gold>Romeu e Julieta</gold> com final feliz reescrito à mão!
-> festa_livre_hub

=== festa_presente_6 ===
~ gifts_opened += 1
#sfx:molly_purr #speaker:narrador #expr:none
<gold>PRESENTE #6 (Laço da Molly)</gold>: Um broche de gatinha preta de olhos amarelos e um abraço gigante do Bruno!
-> festa_livre_hub
